#!/usr/bin/env node
/**
 * Persistent local MongoDB for development.
 *
 *   npm run db:local
 *
 * Unlike `npm run db` (mongodb-memory-server, temporary directory discarded on
 * exit), this runs a real mongod with its data in backend/.data/mongodb so the
 * administrator, sessions and content survive a restart.
 *
 * It reuses the mongod binary that mongodb-memory-server already downloaded, so
 * nothing extra has to be installed.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(backendRoot, '.data', 'mongodb')
const logPath = path.join(backendRoot, '.data', 'mongod.log')
const port = Number(process.env.DEV_DB_PORT || 27017)

function findMongod() {
  const cacheDir = path.join(backendRoot, 'node_modules', '.cache', 'mongodb-memory-server')
  if (!fs.existsSync(cacheDir)) return null
  const hit = fs.readdirSync(cacheDir).find((name) => name.startsWith('mongod'))
  return hit ? path.join(cacheDir, hit) : null
}

const binary = findMongod()
if (!binary) {
  console.error('[db:local] No mongod binary found. Run `npm install` once so mongodb-memory-server')
  console.error('[db:local] downloads one, or install MongoDB Community and use its own service.')
  process.exit(1)
}

fs.mkdirSync(dataDir, { recursive: true })

const child = spawn(
  binary,
  ['--dbpath', dataDir, '--port', String(port), '--bind_ip', '127.0.0.1', '--logpath', logPath, '--logappend'],
  { stdio: 'inherit' },
)

console.log(`[db:local] mongod on mongodb://127.0.0.1:${port} — data in backend/.data/mongodb`)
console.log('[db:local] Data persists here across restarts. Press Ctrl+C to stop.')

child.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal)
  })
}
