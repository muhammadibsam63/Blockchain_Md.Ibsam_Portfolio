import { Router } from 'express'
import { z } from 'zod'
import config from '../config/env.js'
import { Session, ActivityLog } from '../models/index.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireCsrf, requireDatabase, logActivity } from '../middleware/auth.js'
import { loginLimiter } from '../middleware/rateLimiters.js'
import { asyncHandler, unauthorized } from '../utils/httpError.js'
import {
  authenticate,
  createSession,
  cookieOptions,
  csrfCookieOptions,
  destroyAllSessions,
  destroySession,
  hashPassword,
  verifyPassword,
} from '../services/authService.js'

const router = Router()

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(200),
})

router.post(
  '/login',
  requireDatabase,
  loginLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const admin = await authenticate(req.body.email, req.body.password)
    const { token, csrfToken, expiresAt } = await createSession(admin, req)

    res.cookie(config.sessionCookie, token, cookieOptions(config.sessionTtlMs))
    res.cookie(config.csrfCookie, csrfToken, csrfCookieOptions(config.sessionTtlMs))

    await logActivity({
      req: { ...req, admin },
      action: 'auth.login',
      entity: 'admin',
      entityId: admin._id,
      summary: 'Signed in to the control studio',
    })

    res.json({
      ok: true,
      data: {
        admin: admin.toPublic(),
        csrfToken,
        expiresAt: expiresAt.toISOString(),
      },
    })
  }),
)

router.get(
  '/session',
  asyncHandler(async (req, res) => {
    if (!req.admin) {
      return res.json({ ok: true, data: { authenticated: false, admin: null } })
    }
    res.set('Cache-Control', 'no-store')
    res.json({ ok: true, data: { authenticated: true, admin: req.admin.toPublic() } })
  }),
)

router.post(
  '/logout',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    await destroySession(req)
    await logActivity({
      req,
      action: 'auth.logout',
      entity: 'admin',
      entityId: req.admin._id,
      summary: 'Signed out',
    })
    res.clearCookie(config.sessionCookie, cookieOptions(0))
    res.clearCookie(config.csrfCookie, csrfCookieOptions(0))
    res.json({ ok: true, data: { authenticated: false } })
  }),
)

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(200)
      .regex(/[a-zA-Z]/, 'Include a letter.')
      .regex(/[0-9]/, 'Include a number.'),
  })
  .strict()

router.put(
  '/password',
  requireAuth,
  requireCsrf,
  validate(passwordSchema),
  asyncHandler(async (req, res) => {
    const admin = await req.admin.constructor.findById(req.admin._id).select('+passwordHash')
    const ok = await verifyPassword(req.body.currentPassword, admin.passwordHash)
    if (!ok) throw unauthorized('Your current password is not correct.')

    admin.passwordHash = await hashPassword(req.body.newPassword)
    admin.passwordChangedAt = new Date()
    admin.tokenVersion += 1
    await admin.save()

    await destroyAllSessions(admin._id)
    const { token, csrfToken } = await createSession(admin, req)
    res.cookie(config.sessionCookie, token, cookieOptions(config.sessionTtlMs))
    res.cookie(config.csrfCookie, csrfToken, csrfCookieOptions(config.sessionTtlMs))

    await logActivity({
      req,
      action: 'auth.password_changed',
      entity: 'admin',
      entityId: admin._id,
      summary: 'Password changed — other sessions signed out',
    })

    res.json({ ok: true, data: { csrfToken } })
  }),
)

router.get(
  '/sessions',
  requireAuth,
  asyncHandler(async (req, res) => {
    const sessions = await Session.find({
      admin: req.admin._id,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .lean()

    res.set('Cache-Control', 'no-store')
    res.json({
      ok: true,
      data: sessions.map((session) => ({
        id: String(session._id),
        current: session.tokenHash === req.session.tokenHash,
        ip: session.ip,
        userAgent: session.userAgent,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
      })),
    })
  }),
)

router.delete(
  '/sessions',
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    const result = await Session.deleteMany({
      admin: req.admin._id,
      tokenHash: { $ne: req.session.tokenHash },
    })
    await logActivity({
      req,
      action: 'auth.sessions_revoked',
      entity: 'admin',
      entityId: req.admin._id,
      summary: `${result.deletedCount} other session(s) revoked`,
    })
    res.json({ ok: true, data: { revoked: result.deletedCount } })
  }),
)

router.get(
  '/activity',
  requireAuth,
  asyncHandler(async (req, res) => {
    const entries = await ActivityLog.find({}).sort({ createdAt: -1 }).limit(60).lean()
    res.set('Cache-Control', 'no-store')
    res.json({
      ok: true,
      data: entries.map((entry) => ({
        id: String(entry._id),
        actor: entry.actor,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId,
        summary: entry.summary,
        createdAt: entry.createdAt,
      })),
    })
  }),
)

export default router
