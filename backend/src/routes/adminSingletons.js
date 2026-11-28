import { Router } from 'express'
import { Profile, Settings, MediaAsset } from '../models/index.js'
import { requireAuth, requireCsrf, logActivity } from '../middleware/auth.js'
import { uploadLimiter } from '../middleware/rateLimiters.js'
import { upload, storeUpload, removeUpload } from '../services/mediaService.js'
import { asyncHandler, badRequest } from '../utils/httpError.js'
import { present } from '../utils/serialise.js'

const router = Router()

async function upsertSingleton(Model, key, payload) {
  return Model.findOneAndUpdate(
    { key },
    { $set: { ...payload, key } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )
}

router.get(
  '/profile',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const profile = await Profile.findOne({ key: 'profile' }).lean()
    res.set('Cache-Control', 'no-store')
    res.json({ ok: true, data: profile ? present(profile) : null })
  }),
)

router.put(
  '/profile',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const payload = { ...req.body }
    delete payload._id
    delete payload.id
    delete payload.key
    const profile = await upsertSingleton(Profile, 'profile', payload)
    await logActivity({ req, action: 'update', entity: 'profile', entityId: profile._id, summary: 'Updated profile' })
    res.json({ ok: true, data: present(profile) })
  }),
)

router.get(
  '/settings',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const settings = await Settings.findOne({ key: 'settings' }).lean()
    res.set('Cache-Control', 'no-store')
    res.json({ ok: true, data: settings ? present(settings) : null })
  }),
)

router.put(
  '/settings',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const payload = { ...req.body }
    delete payload._id
    delete payload.id
    delete payload.key
    const settings = await upsertSingleton(Settings, 'settings', payload)
    await logActivity({ req, action: 'update', entity: 'settings', entityId: settings._id, summary: 'Updated site settings' })
    res.json({ ok: true, data: present(settings) })
  }),
)

/** Resume upload: PDF only, stored through the same validated media pipeline. */
router.post(
  '/resume',
  requireAuth,
  requireCsrf,
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('Attach a PDF file in the "file" field.')
    if (req.file.mimetype !== 'application/pdf') throw badRequest('The resume must be a PDF.')

    const stored = await storeUpload(req.file.buffer, {
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      folder: 'cv',
      uploadedBy: req.admin.email,
    })
    const asset = await MediaAsset.create(stored)
    const settings = await upsertSingleton(Settings, 'settings', {
      cvUrl: stored.url,
      cvName: req.file.originalname,
      cvAssetId: String(asset._id),
    })

    await logActivity({ req, action: 'upload', entity: 'resume', entityId: asset._id, summary: 'Replaced the resume PDF' })
    res.status(201).json({ ok: true, data: present(asset), settings: present(settings) })
  }),
)

router.delete(
  '/resume',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const settings = await Settings.findOne({ key: 'settings' })
    if (settings?.cvAssetId) {
      const asset = await MediaAsset.findById(settings.cvAssetId)
      if (asset) {
        await removeUpload(asset)
        await asset.deleteOne()
      }
    }
    if (settings) {
      settings.cvUrl = ''
      settings.cvName = ''
      settings.cvAssetId = ''
      await settings.save()
    }
    await logActivity({ req, action: 'delete', entity: 'resume', summary: 'Removed the resume PDF' })
    res.json({ ok: true, data: { removed: true } })
  }),
)

export default router
