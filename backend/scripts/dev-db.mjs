#!/usr/bin/env node
/**
 * Optional local database for development when MongoDB is not installed.
 *
 *   npm run db      # starts an in-memory MongoDB on mongodb://127.0.0.1:27017
 *
 * Data lives in a temporary directory and is lost when the process stops.
 * For anything you want to keep, use a real local MongoDB or an Atlas URI.
 * This is development tooling — never point production at it.
 */
import { MongoMemoryServer } from 'mongodb-memory-server'

const port = Number(process.env.DEV_DB_PORT || 27017)

const server = await MongoMemoryServer.create({
  instance: { port, dbName: 'ibsam_portfolio', ip: '127.0.0.1' },
})

console.log(`[dev-db] MongoDB ready at ${server.getUri('ibsam_portfolio')}`)
console.log('[dev-db] Temporary storage — stops with this process (Ctrl+C).')

async function stop() {
  await server.stop()
  process.exit(0)
}

process.on('SIGINT', stop)
process.on('SIGTERM', stop)
