import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import config from '../config/env.js'
import { AdminUser, Session } from '../models/index.js'
import { HttpError, unauthorized } from '../utils/httpError.js'
import { isAllowedOrigin } from '../utils/origin.js'

const BCRYPT_ROUNDS = 12
const SESSION_BYTES = 32
const CSRF_BYTES = 24

export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS)
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

function hmac(value) {
  return crypto.createHmac('sha256', config.sessionSecret).update(String(value)).digest('hex')
}

export function safeEqual(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

export function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.isProduction || config.cookieSameSite === 'none',
    path: '/',
    maxAge: maxAgeMs,
  }
}

export function csrfCookieOptions(maxAgeMs) {
  return {
    httpOnly: false, // the browser client must echo it in a header
    sameSite: config.cookieSameSite,
    secure: config.isProduction || config.cookieSameSite === 'none',
    path: '/',
    maxAge: maxAgeMs,
  }
}

/** Creates a server-side session and returns the raw tokens to put in cookies. */
export async function createSession(admin, req) {
  const token = crypto.randomBytes(SESSION_BYTES).toString('hex')
  const csrfToken = crypto.randomBytes(CSRF_BYTES).toString('hex')
  const expiresAt = new Date(Date.now() + config.sessionTtlMs)

  await Session.create({
    admin: admin._id,
    tokenHash: hmac(token),
    csrfHash: hmac(csrfToken),
    expiresAt,
    ip: req.ip || '',
    userAgent: String(req.get('user-agent') || '').slice(0, 300),
  })

  return { token, csrfToken, expiresAt }
}

/** Resolves the current admin from the session cookie, or null. */
export async function resolveSession(req) {
  const token = req.cookies?.[config.sessionCookie]
  if (!token || !config.sessionSecret) return null

  const session = await Session.findOne({ tokenHash: hmac(token) }).lean()
  if (!session) return null
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    await Session.deleteOne({ _id: session._id })
    return null
  }

  const admin = await AdminUser.findById(session.admin)
  if (!admin || !admin.active) {
    await Session.deleteOne({ _id: session._id })
    return null
  }
  return { session, admin }
}

export async function destroySession(req) {
  const token = req.cookies?.[config.sessionCookie]
  if (!token) return
  await Session.deleteOne({ tokenHash: hmac(token) })
}

export async function destroyAllSessions(adminId) {
  await Session.deleteMany({ admin: adminId })
}

export async function authenticate(email, password) {
  const normalised = String(email || '').trim().toLowerCase()
  const admin = await AdminUser.findOne({ email: normalised }).select('+passwordHash')
  if (!admin) {
    // Constant-ish work so a missing account is not obviously faster.
    await bcrypt.compare(String(password || ''), '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv')
    throw unauthorized('Those credentials are not valid.')
  }
  if (!admin.active) throw new HttpError(403, 'This account is disabled.')
  if (admin.lockedUntil && admin.lockedUntil.getTime() > Date.now()) {
    throw new HttpError(429, 'Too many failed attempts. Try again later.')
  }

  const ok = await verifyPassword(String(password || ''), admin.passwordHash)
  if (!ok) {
    admin.failedAttempts += 1
    if (admin.failedAttempts >= 5) {
      admin.lockedUntil = new Date(Date.now() + 1000 * 60 * 15)
      admin.failedAttempts = 0
    }
    await admin.save()
    throw unauthorized('Those credentials are not valid.')
  }

  admin.failedAttempts = 0
  admin.lockedUntil = null
  admin.lastLoginAt = new Date()
  await admin.save()
  return admin
}

export function verifyCsrf(req, session) {
  const header = req.get('x-csrf-token') || ''
  if (!header) return false
  return safeEqual(hmac(header), session.csrfHash)
}

export function verifyOrigin(req) {
  // Same-origin requests are always trusted; configured origins cover the
  // Vite dev server and any split-origin deployment.
  return isAllowedOrigin(req, req.get('origin'))
}

export const authService = {
  hashPassword,
  verifyPassword,
  createSession,
  resolveSession,
  destroySession,
  destroyAllSessions,
  authenticate,
  verifyCsrf,
  verifyOrigin,
}

export default authService
