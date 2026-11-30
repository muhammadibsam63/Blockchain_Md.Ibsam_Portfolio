import config from '../config/env.js'

/**
 * Origin checks used by CORS and the CSRF guard.
 *
 * A request is trusted when its Origin is one of the configured client origins
 * *or* it is the same origin that served the request. The second rule keeps
 * every host of this deployment (project aliases, custom domains, localhost)
 * working without maintaining a growing allow-list, and it is still safe: a
 * foreign site can never make its Origin match our own host.
 */

export function normalizeOrigin(value) {
  if (!value) return ''
  try {
    return new URL(String(value)).origin
  } catch {
    return ''
  }
}

export function requestOrigin(req) {
  const forwardedProto = req.headers['x-forwarded-proto']
  const forwardedHost = req.headers['x-forwarded-host']
  const proto = String(forwardedProto || req.protocol || 'https').split(',')[0].trim()
  const host = String(forwardedHost || req.headers.host || '').split(',')[0].trim()
  if (!host) return ''
  return `${proto}://${host}`
}

export function isAllowedOrigin(req, origin) {
  // Non-browser clients (curl, tests, server-to-server) send no Origin.
  if (!origin) return true
  const candidate = normalizeOrigin(origin)
  if (!candidate) return false
  if (config.clientOrigins.some((allowed) => normalizeOrigin(allowed) === candidate)) return true
  const self = normalizeOrigin(requestOrigin(req))
  return Boolean(self) && candidate === self
}

export default isAllowedOrigin
