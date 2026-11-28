import { connectDatabase } from '../backend/src/config/db.js'
import { createApp } from '../backend/src/app.js'

const app = createApp()
let pending = null

async function ensureDatabase() {
  if (!pending) pending = connectDatabase()
  const result = await pending
  if (!result.connected) pending = null
  return result
}

export default async function handler(req, res) {
  // The rewrite may strip the /api prefix; Express expects it.
  if (!req.url.startsWith('/api')) req.url = '/api' + req.url
  await ensureDatabase()
  return app(req, res)
}
