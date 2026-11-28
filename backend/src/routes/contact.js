import { Router } from 'express'
import { z } from 'zod'
import { Message } from '../models/index.js'
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js'
import { contactLimiter } from '../middleware/rateLimiters.js'
import { validate } from '../middleware/validate.js'
import { asyncHandler, badRequest } from '../utils/httpError.js'
import { emailEnabled } from '../config/env.js'
import { presentMany } from '../utils/serialise.js'

const router = Router()

const contactSchema = z
  .object({
    name: z.string().trim().min(2, 'Please add your name.').max(120),
    email: z.string().trim().email('That email address does not look valid.').max(200),
    subject: z.string().trim().min(3, 'Add a short subject.').max(200),
    message: z.string().trim().min(12, 'A little more detail would help (12+ characters).').max(5000),
    // Honeypot: real users never fill a hidden field.
    company: z.string().max(120).optional().default(''),
  })
  .strict()

router.post(
  '/',
  requireDatabase,
  contactLimiter,
  validate(contactSchema),
  asyncHandler(async (req, res) => {
    if (req.body.company) {
      // Silently accept and discard bot submissions.
      return res.status(202).json({ ok: true, data: { stored: false } })
    }

    const message = await Message.create({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
      ip: req.ip || '',
      userAgent: String(req.get('user-agent') || '').slice(0, 300),
    })

    // No SMTP transport is configured unless the owner supplies credentials, and
    // we never claim an email was sent when it was not.
    res.status(201).json({
      ok: true,
      data: {
        id: String(message._id),
        stored: true,
        emailed: false,
        note: emailEnabled
          ? 'Stored. Email notification is configured but delivery is checked separately.'
          : 'Stored in the studio inbox. No email delivery is configured.',
      },
    })
  }),
)

router.get(
  '/messages',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const messages = await Message.find({}).sort({ createdAt: -1 }).limit(200).lean()
    res.set('Cache-Control', 'no-store')
    res.json({ ok: true, data: presentMany(messages) })
  }),
)

router.patch(
  '/messages/:id',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const status = req.body?.status
    if (!['unread', 'read', 'archived'].includes(status)) {
      throw badRequest('Status must be unread, read or archived.')
    }
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true },
    )
    if (!updated) throw badRequest('That message no longer exists.')
    res.json({ ok: true, data: updated.toJSON() })
  }),
)

router.delete(
  '/messages/:id',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    await Message.findByIdAndDelete(req.params.id)
    res.json({ ok: true, data: { deleted: true } })
  }),
)

export default router
