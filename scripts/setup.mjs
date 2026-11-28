#!/usr/bin/env node
/**
 * IBSAM® one-command local setup.
 *
 *   node scripts/setup.mjs
 *
 * Checks Node, installs dependencies when missing, creates backend/.env from the
 * template with a generated SESSION_SECRET, validates everything it can and
 * prints exactly what is still missing. It never overwrites an existing .env.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const backend = path.join(root, 'backend')
const steps = []
const missing = []

const ok = (message) => steps.push(`  ✓ ${message}`)
const warn = (message) => steps.push(`  ! ${message}`)

function run(command, cwd) {
  execSync(command, { cwd, stdio: 'inherit', shell: true })
}

console.log('\nIBSAM® — full-stack setup\n')

// 1. Node version ------------------------------------------------------------
const major = Number(process.versions.node.split('.')[0])
if (major < 20) {
  console.error(`Node ${process.versions.node} is too old. Install Node 20 or newer.`)
  process.exit(1)
}
ok(`Node ${process.versions.node}`)

// 2. Dependencies ------------------------------------------------------------
if (!fs.existsSync(path.join(root, 'node_modules'))) {
  console.log('Installing frontend dependencies…')
  run('npm install --no-audit --no-fund', root)
  ok('frontend dependencies installed')
} else {
  ok('frontend dependencies present')
}

if (!fs.existsSync(path.join(backend, 'node_modules'))) {
  console.log('Installing backend dependencies…')
  run('npm install --no-audit --no-fund', backend)
  ok('backend dependencies installed')
} else {
  ok('backend dependencies present')
}

// 3. Environment -------------------------------------------------------------
const envPath = path.join(backend, '.env')
const examplePath = path.join(backend, '.env.example')

if (fs.existsSync(envPath)) {
  ok('backend/.env exists (left untouched)')
} else if (fs.existsSync(examplePath)) {
  const secret = crypto.randomBytes(48).toString('hex')
  let template = fs.readFileSync(examplePath, 'utf8')
  template = template.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${secret}`)
  template = template.replace(
    /^# The setup script creates one for local development\.$/m,
    '# Generated locally by scripts/setup.mjs — keep this file out of git.',
  )
  fs.writeFileSync(envPath, template, { mode: 0o600 })
  ok('created backend/.env with a generated SESSION_SECRET')
} else {
  warn('backend/.env.example is missing')
}

if (fs.existsSync(path.join(root, '.env'))) {
  ok('.env (frontend) exists (left untouched)')
} else if (fs.existsSync(path.join(root, '.env.example'))) {
  fs.copyFileSync(path.join(root, '.env.example'), path.join(root, '.env'))
  ok('created frontend .env from the template')
}

// 4. Validate ----------------------------------------------------------------
const env = {}
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
      if (match) env[match[1]] = match[2]
    })
}

if (!env.MONGODB_URI) missing.push('MONGODB_URI — local mongodb://127.0.0.1:27017/ibsam_portfolio or an Atlas URI')
if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) missing.push('SESSION_SECRET (32+ characters)')
if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
  missing.push('Cloudinary credentials (optional: uploads fall back to backend/uploads)')
}
if (!env.SMTP_HOST) missing.push('SMTP credentials (optional: messages are stored in the studio inbox)')
if (!env.ADMIN_EMAIL) missing.push('ADMIN_EMAIL / ADMIN_PASSWORD for npm run create-admin')

console.log('\nChecks')
steps.forEach((step) => console.log(step))

if (missing.length) {
  console.log('\nStill required:')
  missing.forEach((item) => console.log(`  - ${item}`))
}

console.log(`
Next steps
  1. Start MongoDB (local service or MongoDB Atlas).
  2. cd backend && npm run create-admin     # creates the first administrator
  3. npm run dev                            # terminal 1 — API on :4000
  4. npm run dev                            # terminal 2 (project root) — site on :5173
  5. Open http://localhost:5173/login

Nothing above invented a credential: any value still listed as required must come
from you or your hosting provider.
`)
