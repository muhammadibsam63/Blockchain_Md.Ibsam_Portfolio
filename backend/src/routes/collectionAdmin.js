import { Router } from 'express'
import { Project } from '../models/index.js'
import { requireAuth, requireCsrf, requireDatabase, logActivity } from '../middleware/auth.js'
import { asyncHandler, badRequest, notFound } from '../utils/httpError.js'
import { applyOrder, escapeRegex, pagination, present, presentMany } from '../utils/serialise.js'
import { uniqueSlug } from '../models/shared.js'
import { searchTerm } from '../utils/search.js'

export const read = (source) => asyncHandler(async (req, res) => res.json({ ok: true, data: source(req) }))

/**
 * Builds a CRUD router for one CMS collection.
 *
 * @param {object} options
 * @param {import('mongoose').Model} options.Model
 * @param {string} options.entity   label used in activity logs and errors
 * @param {string[]} options.searchFields
 * @param {(payload: object) => Promise<object>} [options.prepare]  runs before create/update
 */
export function collectionAdminRouter({ Model, entity, searchFields = [], prepare }) {
  const router = Router()

  router.get(
    '/',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { page, limit, skip } = pagination(req.query)
      const filter = {}
      const term = searchTerm(req.query.search)
      if (term) {
        filter.$or = searchFields.map((field) => ({
          [field]: { $regex: '^' + escapeRegex(term), $options: 'i' },
        }))
      }
      if (req.query.published === 'true') filter.published = true
      if (req.query.published === 'false') filter.published = false

      const [items, total] = await Promise.all([
        Model.find(filter).sort({ order: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
        Model.countDocuments(filter),
      ])

      res.set('Cache-Control', 'no-store')
      res.json({
        ok: true,
        data: presentMany(items),
        meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
      })
    }),
  )

  router.post(
    '/',
    requireAuth,
    requireCsrf,
    asyncHandler(async (req, res) => {
      const payload = prepare ? await prepare(req.body, { req, Model, mode: 'create' }) : req.body
      const last = await Model.findOne({}).sort({ order: -1 }).select('order').lean()
      if (payload.order == null) payload.order = (last?.order || 0) + 1
      const created = await Model.create(payload)
      await logActivity({ req, action: 'create', entity, entityId: created._id, summary: `Created ${entity}` })
      res.status(201).json({ ok: true, data: present(created) })
    }),
  )

  router.patch(
    '/order',
    requireAuth,
    requireCsrf,
    asyncHandler(async (req, res) => {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids : []
      if (!ids.length) throw badRequest('Send an array of ids to reorder.')
      const updated = await applyOrder(Model, ids)
      await logActivity({ req, action: 'reorder', entity, summary: `Reordered ${updated} ${entity} entries` })
      res.json({ ok: true, data: { updated } })
    }),
  )

  router.get(
    '/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id).lean()
      if (!doc) throw notFound(`${entity} not found.`)
      res.json({ ok: true, data: present(doc) })
    }),
  )

  router.patch(
    '/:id',
    requireAuth,
    requireCsrf,
    asyncHandler(async (req, res) => {
      const payload = prepare
        ? await prepare(req.body, { req, Model, mode: 'update', id: req.params.id })
        : req.body
      delete payload._id
      delete payload.id
      const updated = await Model.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true, runValidators: true })
      if (!updated) throw notFound(`${entity} not found.`)
      await logActivity({ req, action: 'update', entity, entityId: updated._id, summary: `Updated ${entity}` })
      res.json({ ok: true, data: present(updated) })
    }),
  )

  router.delete(
    '/:id',
    requireAuth,
    requireCsrf,
    asyncHandler(async (req, res) => {
      const deleted = await Model.findByIdAndDelete(req.params.id)
      if (!deleted) throw notFound(`${entity} not found.`)
      await logActivity({ req, action: 'delete', entity, entityId: deleted._id, summary: `Deleted ${entity}` })
      res.json({ ok: true, data: { deleted: true } })
    }),
  )

  return router
}

/** Projects additionally maintain a unique slug and a publish flag. */
export async function prepareProject(body, { Model, mode, id }) {
  const payload = { ...body }
  delete payload._id
  delete payload.id

  if (typeof payload.technologies === 'string') {
    payload.technologies = payload.technologies.split(',').map((item) => item.trim()).filter(Boolean)
  }
  if (typeof payload.features === 'string') {
    payload.features = payload.features.split(',').map((item) => item.trim()).filter(Boolean)
  }

  const needsSlug = mode === 'create' || payload.slug !== undefined || payload.title
  if (needsSlug) {
    const base = payload.slug || payload.title
    const existing = await Model.find({ _id: { $ne: id || null } }).select('slug').lean()
    const taken = new Set(existing.map((item) => item.slug))
    payload.slug =
      mode === 'create' || !payload.slug ? uniqueSlug(base, taken) : uniqueSlug(payload.slug, taken)
  }

  if (payload.featured === 'true') payload.featured = true
  if (payload.featured === 'false') payload.featured = false
  if (payload.published === 'true') payload.published = true
  if (payload.published === 'false') payload.published = false

  return payload
}

export function projectAdminRouter() {
  return collectionAdminRouter({
    Model: Project,
    entity: 'project',
    searchFields: ['title', 'slug', 'category', 'status'],
    prepare: prepareProject,
  })
}
