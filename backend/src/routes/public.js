import { Router } from 'express'
import { Project, Skill, Experience, Education, Certification, Profile, Settings } from '../models/index.js'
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
