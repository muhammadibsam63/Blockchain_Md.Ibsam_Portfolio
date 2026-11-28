import config, { validateEnv } from './config/env.js'
import { connectDatabase, disconnectDatabase } from './config/db.js'
import { createApp } from './app.js'

const { ok } = validateEnv({ exit: false })
const db = await connectDatabase()

const app = createApp()
const server = app.listen(config.port, '127.0.0.1', () => {
  // `PORT=0` asks the OS for a free port, so log the real bound address.
  const address = server.address()
  const port = typeof address === 'object' && address ? address.port : config.port
  console.log(
    `[api] listening on http://127.0.0.1:${port} — db: ${
      db.connected ? 'connected' : 'unavailable'
    } — env: ${config.env}${ok ? '' : ' (incomplete configuration)'}`,
  )
})

server.on('error', (error) => {
  console.error('[api] failed to start:', error.message)
  process.exitCode = 1
})

async function shutdown(signal) {
  console.log(`[api] ${signal} received, shutting down`)
  server.close(async () => {
    await disconnectDatabase()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 8000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
