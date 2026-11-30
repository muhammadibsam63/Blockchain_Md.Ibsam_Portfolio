import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import config, { backendRoot } from './config/env.js'
import { loadSession } from './middleware/auth.js'
import { HttpError } from './utils/httpError.js'
import { isAllowedOrigin } from './utils/origin.js'
import { apiLimiter } from './middleware/rateLimiters.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'
import healthRoutes from './routes/health.js'
import authRoutes from './routes/auth.js'
import publicRoutes from './routes/public.js'
import contactRoutes from './routes/contact.js'
import singletons from './routes/adminSingletons.js'
import mediaRoutes from './routes/adminMedia.js'
import backupRoutes from './routes/adminBackup.js'
import { collectionAdminRouter, projectAdminRouter } from './routes/collectionAdmin.js'
import { Skill, Experience, Education, Certification } from './models/index.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1)

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  )
  app.use(compression())
  app.use(
    cors((req, callback) => {
      const origin = req.get('origin')
      const allowed = isAllowedOrigin(req, origin)
      callback(allowed ? null : new HttpError(403, 'Request origin is not allowed.'), {
        origin: origin || true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'x-csrf-token'],
      })
    }),
  )
  app.use(express.json({ limit: '2mb' }))
  app.use(express.urlencoded({ extended: false, limit: '200kb' }))
  app.use(cookieParser())
  if (config.env !== 'test') {
    app.use(morgan(config.isProduction ? 'combined' : 'dev'))
  }

  // Local media fallback (Cloudinary assets are served from Cloudinary).
  app.use(
    '/uploads',
    express.static(config.uploadsDir, {
      maxAge: '7d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff')
      },
    }),
  )

  app.use('/api', apiLimiter)
  app.use('/api/health', healthRoutes)
  app.use('/api', loadSession)

  app.use('/api/auth', authRoutes)
  app.use('/api', publicRoutes)
  app.use('/api/contact', contactRoutes)

  app.use('/api/admin', singletons)
  app.use('/api/admin/media', mediaRoutes)
  app.use('/api/admin', backupRoutes)
  app.use('/api/admin/projects', projectAdminRouter())
  app.use(
    '/api/admin/skills',
    collectionAdminRouter({ Model: Skill, entity: 'skill', searchFields: ['name', 'category'] }),
  )
  app.use(
    '/api/admin/experience',
    collectionAdminRouter({ Model: Experience, entity: 'experience', searchFields: ['title', 'company'] }),
  )
  app.use(
    '/api/admin/education',
    collectionAdminRouter({ Model: Education, entity: 'education', searchFields: ['title', 'institution'] }),
  )
  app.use(
    '/api/admin/certifications',
    collectionAdminRouter({ Model: Certification, entity: 'certification', searchFields: ['title', 'issuer'] }),
  )

  // In a single-host deployment the API can serve the built SPA.
  const dist = path.resolve(backendRoot, '../dist')
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist, { maxAge: '1h' }))
    app.get(/^(?!\/api|\/uploads).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))
  }

  app.use('/api', notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp
