import { HttpError, notFound } from '../utils/httpError.js'
import logger from '../utils/logger.js'

export function notFoundHandler(req, _res, next) {
  next(notFound(`No API route matches ${req.method} ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, _next) {
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500)
  const isServerError = status >= 500
  const exposed = error.expose ?? status < 500

  if (isServerError) {
    logger.error('Unhandled request error', {
      message: error.message,
      path: req.originalUrl,
      method: req.method,
    })
  }

  const body = {
    ok: false,
    error: {
      message: exposed ? error.message : 'Something went wrong on the server.',
      ...(error.details ? { fields: error.details } : {}),
    },
  }

  if (error.name === 'ValidationError' && error.errors) {
    body.error.fields = Object.fromEntries(
      Object.entries(error.errors).map(([key, value]) => [key, value.message]),
    )
    body.error.message = 'Some fields need attention.'
    body.ok = false
  }

  if (error.code === 11000) {
    body.error.message = `That ${Object.keys(error.keyValue || { value: '' })[0]} is already in use.`
    body.error.fields = Object.fromEntries(
      Object.keys(error.keyValue || {}).map((key) => [key, 'Already in use']),
    )
    res.status(409).json(body)
    return
  }

  if (error instanceof HttpError === false && status === 500) {
    // Do not leak internals in production.
    if (process.env.NODE_ENV !== 'production') body.error.debug = error.message
  }

  res.status(status).json(body)
}

/** 404s for anything that is not an API or static route, once the SPA fallback misses. */
export function apiNotFound(req, res) {
  res.status(404).json({ ok: false, error: { message: `Unknown endpoint ${req.originalUrl}` } })
}

export default { notFoundHandler, errorHandler, apiNotFound }
