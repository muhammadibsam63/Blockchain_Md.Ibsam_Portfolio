import config from '../config/env.js'
import { databaseState } from '../config/db.js'
import { ActivityLog } from '../models/index.js'
import { forbidden, unauthorized, unavailable } from '../utils/httpError.js'
import { resolveSession, verifyCsrf, verifyOrigin } from '../services/authService.js'

/** Attaches req.admin / req.session when a valid session cookie exists. */
export async function loadSession(req, _res, next) {
  try {
    const resolved = await resolveSession(req)
    if (resolved) {
      req.admin = resolved.admin
      req.session = resolved.session
    }
    next()
  } catch (error) {
    next(error)
  }
}

export function requireDatabase(_req, _res, next) {
  const state = databaseState()
  if (!state.connected) {
    // Full driver detail stays in the server log; the client gets the actionable part.
    if (state.error) console.warn('[db] request blocked — database not connected:', state.error)
    return next(
      unavailable(
        state.error
          ? `Database is not connected (${state.error}). Start MongoDB or set MONGODB_URI.`
          : 'Database is not connected. Start MongoDB or set MONGODB_URI.',
      ),
    )
  }
  next()
}

export function requireAuth(req, _res, next) {
  if (!req.admin) return next(unauthorized('Sign in to continue.'))
  next()
}

export function requireOwner(req, _res, next) {
  if (!req.admin) return next(unauthorized('Sign in to continue.'))
  if (req.admin.role !== 'owner') return next(forbidden('Only the owner account may do this.'))
  next()
}

/**
 * CSRF defence for every state-changing admin request:
 *  1. the Origin must be an allowed client origin,
 *  2. the `x-csrf-token` header must match the value bound to this session.
 */
export function requireCsrf(req, _res, next) {
  if (!req.session) return next(unauthorized('Sign in to continue.'))
  if (!verifyOrigin(req)) return next(forbidden('Request origin is not allowed.'))
  if (!verifyCsrf(req, req.session)) return next(forbidden('Invalid or missing CSRF token.'))
  next()
}

export async function logActivity({ req, action, entity = '', entityId = '', summary = '', meta = {} }) {
  try {
    await ActivityLog.create({
      actor: req?.admin?.email || 'system',
      action,
      entity,
      entityId: String(entityId || ''),
      summary,
      meta,
      ip: req?.ip || '',
    })
  } catch (error) {
    // Logging must never break the request it describes.
    console.warn('[activity] could not record entry:', error.message)
  }
}

export const maxUploadBytes = config.maxUploadBytes
