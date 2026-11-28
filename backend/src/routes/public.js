import { Router } from 'express'
import {
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Profile,
  Settings,
  MediaBlob,
} from '../models/index.js'
import { present, presentMany } from '../utils/serialise.js'
import { asyncHandler } from '../utils/httpError.js'

const router = Router()

const byOrder = { order: 1, createdAt: 1 }

/**
 * Single aggregate endpoint used by the public site. Only published documents
 * are returned; the frontend falls back to its bundled seeds when this fails.
 */
router.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const [projects, skills, experience, education, certifications, profile, settings] =
      await Promise.all([
        Project.find({ published: { $ne: false } }).sort(byOrder).lean(),
        Skill.find({ published: { $ne: false } }).sort(byOrder).lean(),
        Experience.find({ published: { $ne: false } }).sort(byOrder).lean(),
        Education.find({ published: { $ne: false } }).sort(byOrder).lean(),
        Certification.find({ published: { $ne: false } }).sort(byOrder).lean(),
        Profile.findOne({ key: 'profile' }).lean(),
        Settings.findOne({ key: 'settings' }).lean(),
      ])

    // Must always revalidate: an editor saving in the studio has to see the
    // change on the next request, not after a cache window. The ETag keeps
    // revalidation cheap (304 when nothing changed).
    res.set('Cache-Control', 'no-cache')
    res.json({
      ok: true,
      data: {
        profile: profile ? present(profile) : null,
        settings: settings ? present(settings) : null,
        projects: presentMany(projects),
        skills: presentMany(skills),
        experience: presentMany(experience),
        education: presentMany(education),
        certifications: presentMany(certifications),
        updatedAt:
          projects[0]?.updatedAt || profile?.updatedAt || settings?.updatedAt || new Date().toISOString(),
      },
    })
  }),
)

/** Serves media stored in MongoDB (serverless fallback when Cloudinary is off). */
router.get(
  '/media/:assetId',
  asyncHandler(async (req, res, next) => {
    const blob = await MediaBlob.findOne({ assetId: String(req.params.assetId) })
    if (!blob?.data) {
      return res.status(404).json({ ok: false, error: { message: 'Media not found.' } })
    }
    const bytes = Buffer.isBuffer(blob.data) ? blob.data : Buffer.from(blob.data.buffer || blob.data)
    res.set('Content-Type', blob.mime || 'application/octet-stream')
    res.set('Content-Length', String(bytes.length))
    // Private: a removed asset must stop being served, so the shared edge cache
    // is bypassed and only the browser keeps a copy.
    res.set('Cache-Control', 'private, max-age=86400, immutable')
    res.set('X-Content-Type-Options', 'nosniff')
    return res.end(bytes)
  }),
)

router.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const filter = { published: { $ne: false } }
    if (req.query.category) filter.category = String(req.query.category)
    if (req.query.featured === 'true') filter.featured = true
    const projects = await Project.find(filter).sort(byOrder).lean()
    res.set('Cache-Control', 'no-cache')
    res.json({ ok: true, data: presentMany(projects) })
  }),
)

router.get(
  '/projects/:slug',
  asyncHandler(async (req, res) => {
    const project = await Project.findOne({
      slug: req.params.slug,
      published: { $ne: false },
    }).lean()
    if (!project) {
      return res.status(404).json({ ok: false, error: { message: 'Project not found.' } })
    }
    res.set('Cache-Control', 'no-cache')
    res.json({ ok: true, data: present(project) })
  }),
)

router.get(
  '/profile',
  asyncHandler(async (_req, res) => {
    const profile = await Profile.findOne({ key: 'profile' }).lean()
    res.json({ ok: true, data: profile ? present(profile) : null })
  }),
)

router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const settings = await Settings.findOne({ key: 'settings' }).lean()
    res.json({ ok: true, data: settings ? present(settings) : null })
  }),
)

export default router
