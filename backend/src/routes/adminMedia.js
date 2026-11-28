import { Router } from 'express'
import { MediaAsset } from '../models/index.js'
import { requireAuth, requireCsrf, logActivity } from '../middleware/auth.js'
import { uploadLimiter } from '../middleware/rateLimiters.js'
import { upload, storeUpload, removeUpload } from '../services/mediaService.js'
import { asyncHandler, badRequest, notFound } from '../utils/httpError.js'
import { escapeRegex, pagination, present, presentMany } from '../utils/serialise.js'
import { searchTerm } from '../utils/search.js'

const router = Router()

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = pagination(req.query, { defaultLimit: 60, maxLimit: 200 })
    const filter = {}
    const term = searchTerm(req.query.search)
    if (term) {
      const regex = new RegExp(escapeRegex(term), 'i')
      filter.$or = [{ originalName: regex }, { filename: regex }, { alt: regex }]
    }
    if (req.query.kind) filter.kind = String(req.query.kind)

    const [items, total] = await Promise.all([
      MediaAsset.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      MediaAsset.countDocuments(filter),
    ])
    const totalBytes = await MediaAsset.aggregate([{ $group: { _id: null, bytes: { $sum: '$bytes' } } }])

    res.set('Cache-Control', 'no-store')
    res.json({
      ok: true,
      data: presentMany(items),
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
        totalBytes: totalBytes[0]?.bytes || 0,
      },
    })
  }),
)

router.post(
  '/',
  requireAuth,
  requireCsrf,
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('Attach a file in the "file" field.')
    const folder = String(req.body?.folder || 'general').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'general'
    const stored = await storeUpload(req.file.buffer, {
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      folder,
      uploadedBy: req.admin.email,
    })
    const asset = await MediaAsset.create({ ...stored, alt: String(req.body?.alt || '').slice(0, 200) })
    await logActivity({ req, action: 'upload', entity: 'media', entityId: asset._id, summary: `Uploaded ${asset.originalName}` })
    res.status(201).json({ ok: true, data: present(asset) })
  }),
)

router.patch(
  '/:id',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const asset = await MediaAsset.findByIdAndUpdate(
      req.params.id,
      { $set: { alt: String(req.body?.alt || '').slice(0, 200) } },
      { new: true },
    )
    if (!asset) throw notFound('Media asset not found.')
    res.json({ ok: true, data: present(asset) })
  }),
)

router.delete(
  '/:id',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const asset = await MediaAsset.findById(req.params.id)
    if (!asset) throw notFound('Media asset not found.')
    await removeUpload(asset)
    await asset.deleteOne()
    await logActivity({ req, action: 'delete', entity: 'media', entityId: asset._id, summary: `Deleted ${asset.originalName}` })
    res.json({ ok: true, data: { deleted: true } })
  }),
)

export default router
