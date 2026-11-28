import { Router } from 'express'
import { z } from 'zod'
import {
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Profile,
  Settings,
  MediaAsset,
  ActivityLog,
} from '../models/index.js'
import { requireAuth, requireCsrf, requireOwner, logActivity } from '../middleware/auth.js'
import { asyncHandler, badRequest } from '../utils/httpError.js'
import { escapeRegex, present, presentMany } from '../utils/serialise.js'
import { searchTerm } from '../utils/search.js'

const router = Router()

const COLLECTIONS = {
  projects: Project,
  skills: Skill,
  experience: Experience,
  education: Education,
  certifications: Certification,
  media: MediaAsset,
}

const KEY_FIELDS = {
  projects: 'slug',
  skills: 'name',
  experience: 'title',
  education: 'title',
  certifications: 'title',
  media: 'filename',
}

function publicShape(item, collection) {
  const copy = { ...item }
  delete copy._id
  delete copy.__v
  delete copy.createdAt
  delete copy.updatedAt
  delete copy.uploadedBy
  if (collection === 'media') {
    delete copy.provider
    delete copy.publicId
  }
  return copy
}

router.get(
  '/backup',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const data = {
      format: 'ibsam-portfolio-backup',
      version: 2,
      exportedAt: new Date().toISOString(),
      note:
        'Content only. Media files themselves are not embedded — only their URLs and metadata. Admin accounts and sessions are never exported.',
      projects: [],
      skills: [],
      experience: [],
      education: [],
      certifications: [],
      media: [],
      profile: null,
      settings: null,
    }

    for (const [name, Model] of Object.entries(COLLECTIONS)) {
      const items = await Model.find({}).sort({ order: 1, createdAt: 1 }).lean()
      data[name] = presentMany(items).map((item) => publicShape(item, name))
    }
    const profile = await Profile.findOne({ key: 'profile' }).lean()
    const settings = await Settings.findOne({ key: 'settings' }).lean()
    data.profile = profile ? publicShape(present(profile), 'profile') : null
    data.settings = settings ? publicShape(present(settings), 'settings') : null

    res.set('Cache-Control', 'no-store')
    res.set('Content-Disposition', `attachment; filename="ibsam-backup-${Date.now()}.json"`)
    res.json(data)
  }),
)

const restoreSchema = z.object({
  confirmation: z.literal('RESTORE', {
    errorMap: () => ({ message: 'Type RESTORE to confirm the import.' }),
  }),
  // Only these keys are ever read. Admins, sessions and secrets cannot be imported.
  content: z.record(z.string(), z.unknown()),
  collections: z.array(z.string()).optional(),
})

/** Dry run: reports exactly what an import would do, changes nothing. */
router.post(
  '/backup/validate',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const content = req.body?.content
    if (!content || typeof content !== 'object') throw badRequest('Send the parsed backup as "content".')

    const plan = []
    for (const [name, Model] of Object.entries(COLLECTIONS)) {
      const incoming = Array.isArray(content[name]) ? content[name] : null
      if (!incoming) continue
      const existing = await Model.countDocuments({})
      plan.push({ collection: name, incoming: incoming.length, existing, mode: 'replace' })
    }
    if (content.profile) plan.push({ collection: 'profile', incoming: 1, existing: 1, mode: 'replace' })
    if (content.settings) plan.push({ collection: 'settings', incoming: 1, existing: 1, mode: 'merge' })

    if (!plan.length) throw badRequest('That file contains no recognised collections.')

    res.json({
      ok: true,
      data: {
        plan,
        warning:
          'Restoring replaces every document in the listed collections. Administrators, sessions and site secrets are untouched.',
      },
    })
  }),
)

router.post(
  '/backup/restore',
  requireAuth,
  requireOwner,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const parsed = restoreSchema.safeParse(req.body)
    if (!parsed.success) {
      throw badRequest('Type RESTORE to confirm, and send the backup as "content".', {
        confirmation: 'Type RESTORE to confirm the import.',
      })
    }
    const { content, collections } = parsed.data
    const allowed = collections?.length ? collections : Object.keys(COLLECTIONS)
    const applied = []

    for (const name of allowed) {
      const Model = COLLECTIONS[name]
      const incoming = content[name]
      if (!Model || !Array.isArray(incoming)) continue

      const docs = incoming
        .filter((item) => item && typeof item === 'object')
        .map((item, index) => {
          const clean = { ...item }
          delete clean._id
          delete clean.id
          delete clean.createdAt
          delete clean.updatedAt
          delete clean.__v
          if (clean.order == null) clean.order = index + 1
          return clean
        })

      // Slug/uniqueness collisions are resolved before the insert.
      if (name === 'projects') {
        const seen = new Set()
        docs.forEach((doc, index) => {
          const base = String(doc.slug || doc.title || `project-${index + 1}`)
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
          let slug = base || `project-${index + 1}`
          let suffix = 2
          while (seen.has(slug)) slug = `${base}-${suffix++}`
          seen.add(slug)
          doc.slug = slug
        })
      }

      await Model.deleteMany({})
      if (docs.length) {
        // insertMany with ordered:false so one bad record does not drop the rest.
        await Model.insertMany(docs, { ordered: false, lean: true }).catch((error) => {
          if (error?.writeErrors?.length) {
            console.warn(`[restore] ${name}: ${error.writeErrors.length} record(s) rejected`)
          } else {
            throw error
          }
        })
      }
      applied.push({ collection: name, restored: docs.length })
    }

    if (content.profile && typeof content.profile === 'object') {
      const payload = { ...content.profile }
      delete payload._id
      delete payload.id
      await Profile.findOneAndUpdate(
        { key: 'profile' },
        { $set: { ...payload, key: 'profile' } },
        { upsert: true, new: true },
      )
      applied.push({ collection: 'profile', restored: 1 })
    }

    if (content.settings && typeof content.settings === 'object') {
      const payload = { ...content.settings }
      delete payload._id
      delete payload.id
      delete payload.key
      await Settings.findOneAndUpdate(
        { key: 'settings' },
        { $set: { ...payload, key: 'settings' } },
        { upsert: true, new: true },
      )
      applied.push({ collection: 'settings', restored: 1 })
    }

    await logActivity({
      req,
      action: 'restore',
      entity: 'backup',
      summary: `Restored ${applied.map((item) => `${item.collection}(${item.restored})`).join(', ')}`,
    })

    res.json({ ok: true, data: { applied } })
  }),
)

router.get(
  '/logs',
  requireAuth,
  asyncHandler(async (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 80))
    const filter = {}
    const term = searchTerm(req.query.search)
    if (term) {
      const regex = new RegExp(escapeRegex(term), 'i')
      filter.$or = [{ action: regex }, { entity: regex }, { actor: regex }, { summary: regex }]
    }
    if (req.query.entity) filter.entity = String(req.query.entity)

    const [items, total] = await Promise.all([
      ActivityLog.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
      ActivityLog.countDocuments(filter),
    ])

    res.set('Cache-Control', 'no-store')
    res.json({
      ok: true,
      data: items.map((entry) => ({
        id: String(entry._id),
        actor: entry.actor,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId,
        summary: entry.summary,
        ip: entry.ip,
        meta: entry.meta,
        createdAt: entry.createdAt,
      })),
      meta: { total },
    })
  }),
)

export default router
