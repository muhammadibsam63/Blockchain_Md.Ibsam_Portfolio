import { Router } from 'express'
import { databaseState } from '../config/db.js'
import { cloudinaryEnabled, emailEnabled } from '../config/env.js'

const router = Router()
const startedAt = Date.now()

router.get('/', (_req, res) => {
  const db = databaseState()
  res.set('Cache-Control', 'no-store')
  res.json({
    ok: db.connected,
    data: {
      status: db.connected ? 'ready' : 'degraded',
      database: db,
      integrations: {
        cloudinary: cloudinaryEnabled,
        email: emailEnabled,
      },
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    },
  })
})

export default router
