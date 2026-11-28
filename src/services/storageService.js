const PREFIX = 'ibsam.v1.'
export const STORE_KEY = `${PREFIX}data`

export const storageKeys = {
  data: STORE_KEY,
  adminDraft: `${PREFIX}admin-draft`,
}

/** Returns true when localStorage is available and writable. */
export function isStorageAvailable() {
  try {
    const probe = `${PREFIX}probe`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch (error) {
    console.warn('[storage] Could not read', key, error)
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return { ok: true }
  } catch (error) {
    console.warn('[storage] Could not write', key, error)
    return { ok: false, error }
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

/** Human-readable storage size of the persisted portfolio. */
export function storageFootprint() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY) || ''
    return new Blob([raw]).size
  } catch {
    return 0
  }
}

/**
 * Validates an imported payload. Unknown keys are ignored, missing collections
 * fall back to the supplied defaults so a partial file can still be restored.
 */
export function parsePortfolioImport(text, defaults) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'The file must contain a portfolio object.' }
  }
  const collections = ['projects', 'skills', 'experience', 'education', 'certifications']
  const next = { ...defaults }
  let recognised = 0

  if (parsed.profile && typeof parsed.profile === 'object') {
    next.profile = { ...defaults.profile, ...parsed.profile }
    recognised += 1
  }
  if (parsed.settings && typeof parsed.settings === 'object') {
    next.settings = { ...defaults.settings, ...parsed.settings }
    recognised += 1
  }
  for (const key of collections) {
    if (Array.isArray(parsed[key])) {
      next[key] = parsed[key].filter((item) => item && typeof item === 'object')
      recognised += 1
    }
  }
  if (recognised === 0) {
    return { ok: false, error: 'No portfolio sections were found in that file.' }
  }
  return { ok: true, data: next }
}

export function downloadJSON(data, filename = 'ibsam-portfolio-export.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default {
  STORE_KEY,
  isStorageAvailable,
  readJSON,
  writeJSON,
  removeKey,
  parsePortfolioImport,
  downloadJSON,
  storageFootprint,
}
