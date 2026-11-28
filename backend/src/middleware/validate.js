import { ZodError } from 'zod'
import { badRequest } from '../utils/httpError.js'

/** Validates req.body/query/params against a zod shape and returns typed data. */
export function validate(shape, source = 'body') {
  return (req, _res, next) => {
    try {
      const parsed = shape.parse(req[source])
      if (source === 'body') req.body = parsed
      else req.validated = { ...(req.validated || {}), [source]: parsed }
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        const fields = {}
        error.issues.forEach((issue) => {
          const key = issue.path.join('.') || '_'
          if (!fields[key]) fields[key] = issue.message
        })
        return next(badRequest('Some fields need attention.', fields))
      }
      next(error)
    }
  }
}

export default validate
