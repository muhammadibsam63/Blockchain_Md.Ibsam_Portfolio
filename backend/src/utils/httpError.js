export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
    this.expose = status < 500
  }
}

export const badRequest = (message, details) => new HttpError(400, message, details)
export const unauthorized = (message = 'Authentication required.') => new HttpError(401, message)
export const forbidden = (message = 'Not allowed.') => new HttpError(403, message)
export const notFound = (message = 'Not found.') => new HttpError(404, message)
export const tooMany = (message = 'Too many requests.') => new HttpError(429, message)
export const unavailable = (message = 'Service unavailable.') => {
  // Deliberate, safe-to-show 503s (e.g. "database not connected") must reach the
  // client, otherwise the UI can only report a generic server error.
  const error = new HttpError(503, message)
  error.expose = true
  return error
}

/** Wraps async route handlers so rejected promises reach the error middleware. */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)

export default HttpError
