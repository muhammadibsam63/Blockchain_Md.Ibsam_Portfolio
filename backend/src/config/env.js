import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const here = path.dirname(fileURLToPath(import.meta.url))
export const backendRoot = path.resolve(here, '../..')

dotenv.config({ path: path.join(backendRoot, '.env') })

const isProduction = process.env.NODE_ENV === 'production'

function list(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 4000),
  // Trailing slashes are stripped so "https://site/" and "https://site" match.
  clientOrigins: list(process.env.CLIENT_ORIGIN || 'http://localhost:5173').map((item) =>
    item.replace(/\/+$/, ''),
  ),
  mongoUri: process.env.MONGODB_URI || '',
  sessionSecret: process.env.SESSION_SECRET || '',
  sessionTtlMs: 1000 * 60 * 60 * 8,
  sessionCookie: 'ibsam_admin_sid',
  csrfCookie: 'ibsam_csrf',
  // 'lax' for same-site deployments and the Vite proxy; 'none' only when the
  // API is served from a different site and HTTPS is enforced.
  cookieSameSite: (process.env.COOKIE_SAMESITE || 'lax').toLowerCase(),
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'ibsam-portfolio',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    to: process.env.CONTACT_TO || '',
  },
  uploadsDir: path.join(backendRoot, 'uploads'),
  maxUploadBytes: 5 * 1024 * 1024,
}

export const cloudinaryEnabled = Boolean(
  config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret,
)

export const emailEnabled = Boolean(config.smtp.host && config.smtp.user && config.smtp.pass)

/**
 * Fails fast in production when a value that has no safe default is missing.
 * In development it reports the gap and keeps the server bootable so the UI can
 * be developed against a partially configured API.
 */
export function validateEnv({ exit = true } = {}) {
  const problems = []
  if (!config.mongoUri) problems.push('MONGODB_URI is not set — no database can be reached.')
  if (!config.sessionSecret) problems.push('SESSION_SECRET is not set — admin sessions cannot be signed.')
  if (config.sessionSecret && config.sessionSecret.length < 32) {
    problems.push('SESSION_SECRET must be at least 32 characters.')
  }
  if (isProduction && config.clientOrigins.some((origin) => origin.includes('localhost'))) {
    problems.push('CLIENT_ORIGIN still points at localhost in production.')
  }
  if (!['lax', 'strict', 'none'].includes(config.cookieSameSite)) {
    problems.push('COOKIE_SAMESITE must be lax, strict or none.')
  }
  if (config.cookieSameSite === 'none' && !isProduction) {
    problems.push('COOKIE_SAMESITE=none requires HTTPS (production) to be accepted by browsers.')
  }

  if (problems.length) {
    const level = isProduction ? 'fatal' : 'warning'
    problems.forEach((problem) => console[level === 'fatal' ? 'error' : 'warn'](`[env] ${problem}`))
    if (isProduction && exit) {
      process.exitCode = 1
      throw new Error('Invalid production environment. See messages above.')
    }
  }

  if (!cloudinaryEnabled) {
    console.warn('[env] Cloudinary is not configured — uploads are stored in backend/uploads locally.')
  }
  if (!emailEnabled) {
    console.warn('[env] SMTP is not configured — contact messages are stored, not emailed.')
  }

  return { ok: problems.length === 0, problems }
}

export default config
