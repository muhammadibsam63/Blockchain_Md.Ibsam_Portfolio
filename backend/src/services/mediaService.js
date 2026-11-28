import crypto from 'node:crypto'
import { constants as fsConstants } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import config, { cloudinaryEnabled } from '../config/env.js'
import cloudinary from '../config/cloudinary.js'
import { MediaBlob } from '../models/index.js'
import { badRequest } from '../utils/httpError.js'

const IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
const DOC_MIME = ['application/pdf']
const ALLOWED = new Set([...IMAGE_MIME, ...DOC_MIME])

const EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
}

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(badRequest('Only JPG, PNG, WebP, AVIF, GIF or PDF files are accepted.'))
    }
    cb(null, true)
  },
})

/** Checks the real file signature, not just the client-supplied MIME type. */
export function assertSignature(buffer, mimetype) {
  const hex = buffer.subarray(0, 12).toString('hex').toLowerCase()
  const text = buffer.subarray(0, 5).toString('ascii')
  const checks = {
    'image/jpeg': hex.startsWith('ffd8ff'),
    'image/png': hex.startsWith('89504e47'),
    'image/gif': text.startsWith('GIF8'),
    'image/webp': text.startsWith('RIFF') && buffer.subarray(8, 12).toString('ascii') === 'WEBP',
    'image/avif': buffer.subarray(4, 8).toString('ascii') === 'ftyp',
    'application/pdf': text.startsWith('%PDF'),
  }
  if (!checks[mimetype]) throw badRequest('That file contents do not match its declared type.')
}

/** Local disk is only used when it is actually writable (see serverless hosts). */
async function localDiskWritable() {
  try {
    await fs.mkdir(config.uploadsDir, { recursive: true })
    await fs.access(config.uploadsDir, fsConstants.W_OK)
    return true
  } catch {
    return false
  }
}

function safeBaseName(originalName) {
  return String(originalName || 'asset')
    .replace(/\.[^./\\]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

async function uploadToCloudinary(buffer, mimetype, originalName, folder) {
  const base = safeBaseName(originalName)
  const isPdf = mimetype === 'application/pdf'
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isPdf ? 'raw' : 'image',
        public_id: `${base}-${crypto.randomBytes(4).toString('hex')}`,
        // Store the original bytes for project screenshots: no lossy re-encode.
        quality: 'auto:best',
        fetch_format: 'auto',
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      },
    )
    stream.end(buffer)
  })
}

/**
 * Persists an upload. Cloudinary when credentials exist, otherwise local disk so
 * the CMS is fully testable offline. Returns the metadata stored on MediaAsset.
 */
export async function storeUpload(buffer, { mimetype, originalname, folder = 'general', uploadedBy = '' }) {
  assertSignature(buffer, mimetype)
  const kind = mimetype === 'application/pdf' ? 'document' : 'image'
  const targetFolder = `${config.cloudinary.folder}/${folder}`

  if (cloudinaryEnabled) {
    const result = await uploadToCloudinary(buffer, mimetype, originalname, targetFolder)
    return {
      filename: result.public_id,
      originalName: originalname,
      url: result.secure_url,
      provider: 'cloudinary',
      publicId: result.public_id,
      mime: mimetype,
      bytes: result.bytes || buffer.length,
      width: result.width || 0,
      height: result.height || 0,
      folder: targetFolder,
      kind,
      uploadedBy,
    }
  }

  const dir = path.join(config.uploadsDir, folder)
  if (await localDiskWritable()) {
    await fs.mkdir(dir, { recursive: true })
    const filename = `${safeBaseName(originalname)}-${crypto.randomBytes(5).toString('hex')}${EXT[mimetype] || ''}`
    await fs.writeFile(path.join(dir, filename), buffer)
    return {
      filename,
      originalName: originalname,
      url: `/uploads/${folder}/${filename}`,
      provider: 'local',
      publicId: '',
      mime: mimetype,
      bytes: buffer.length,
      width: 0,
      height: 0,
      folder,
      kind,
      uploadedBy,
    }
  }

  // Serverless hosts expose a read-only filesystem, so the bytes are kept in
  // MongoDB and streamed back by GET /api/media/:assetId.
  const assetId = crypto.randomUUID()
  await MediaBlob.create({ assetId, mime: mimetype, bytes: buffer.length, data: buffer })
  return {
    filename: `${safeBaseName(originalname)}${EXT[mimetype] || ''}`,
    originalName: originalname,
    url: `/api/media/${assetId}`,
    provider: 'mongo',
    publicId: assetId,
    mime: mimetype,
    bytes: buffer.length,
    width: 0,
    height: 0,
    folder,
    kind,
    uploadedBy,
  }
}

export async function removeUpload(asset) {
  if (!asset) return
  if (asset.provider === 'mongo') {
    const assetId = String(asset.publicId || asset.url || '').split('/').pop()
    if (assetId) await MediaBlob.deleteOne({ assetId })
    return
  }
  if (asset.provider === 'cloudinary' && cloudinaryEnabled && asset.publicId) {
    const resourceType = asset.mime === 'application/pdf' ? 'raw' : 'image'
    await cloudinary.uploader.destroy(asset.publicId, { resource_type: resourceType })
    return
  }
  if (asset.provider === 'local') {
    const relative = String(asset.url || '').replace(/^\/uploads\//, '')
    const absolute = path.join(config.uploadsDir, relative)
    const root = path.resolve(config.uploadsDir)
    if (!path.resolve(absolute).startsWith(root)) {
      throw badRequest('Refusing to delete a file outside the uploads directory.')
    }
    await fs.rm(absolute, { force: true })
  }
}

export default { upload, storeUpload, removeUpload, assertSignature }
