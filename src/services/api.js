/**
 * Browser client for the IBSAM® CMS API.
 *
 * - Same-origin by default (`/api`), proxied by Vite in development and by a
 *   rewrite in production — so the session cookie is first-party.
 * - Set `VITE_API_URL` only when the API is served from a different origin.
 * - Mutations send the double-submit CSRF token from the readable cookie.
 */
const RAW_BASE = import.meta.env.VITE_API_URL || ''
export const API_BASE = RAW_BASE.replace(/\/+$/, '')
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class ApiError extends Error {
  constructor(message, { status = 0, fields = null, offline = false } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
    this.offline = offline
  }
}

function readCookie(name) {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : ''
}

function url(path) {
  return `${API_BASE}/api${path}`
}

async function request(path, { method = 'GET', body, form, signal, expectBlob = false } = {}) {
  const headers = { Accept: 'application/json' }
  let payload

  if (form) {
    payload = form
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  if (MUTATING.has(method)) {
    const token = readCookie('ibsam_csrf')
    if (token) headers['x-csrf-token'] = token
  }

  let response
  try {
    response = await fetch(url(path), {
      method,
      headers,
      body: payload,
      credentials: 'include',
      // Always ask the network: a studio edit has to be visible on the next
      // page load in any browser, not after a cache window.
      cache: 'no-store',
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(
      'The API is not reachable. Start the backend with "npm run dev" inside backend/.',
      { offline: true },
    )
  }

  if (expectBlob && response.ok) return response.blob()

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok) {
    const message =
      data?.error?.message ||
      (response.status === 401
        ? 'Your session has expired. Sign in again.'
        : `Request failed (${response.status}).`)
    throw new ApiError(message, {
      status: response.status,
      fields: data?.error?.fields || null,
    })
  }

  return data
}

const resourcePaths = {
  projects: '/admin/projects',
  skills: '/admin/skills',
  experience: '/admin/experience',
  education: '/admin/education',
  certifications: '/admin/certifications',
}

function resourcePath(collection) {
  const path = resourcePaths[collection]
  if (!path) throw new ApiError(`Unknown collection "${collection}".`)
  return path
}

export const api = {
  health: () => request('/health'),
  getContent: (options = {}) => request('/content', options),

  // Auth ----------------------------------------------------------------
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/auth/logout', { method: 'POST', body: {} }),
  session: () => request('/auth/session'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/password', { method: 'PUT', body: { currentPassword, newPassword } }),
  sessions: () => request('/auth/sessions'),
  revokeOtherSessions: () => request('/auth/sessions', { method: 'DELETE' }),
  activity: () => request('/auth/activity'),

  // Collections ---------------------------------------------------------
  collections: {
    list: (collection) => request(resourcePath(collection)),
    create: (collection, body) => request(resourcePath(collection), { method: 'POST', body }),
    update: (collection, id, body) =>
      request(`${resourcePath(collection)}/${id}`, { method: 'PATCH', body }),
    remove: (collection, id) => request(`${resourcePath(collection)}/${id}`, { method: 'DELETE' }),
    reorder: (collection, ids) =>
      request(`${resourcePath(collection)}/order`, { method: 'PATCH', body: { ids } }),
  },

  // Profile, settings, resume -------------------------------------------
  profile: {
    get: () => request('/admin/profile'),
    save: (body) => request('/admin/profile', { method: 'PUT', body }),
  },
  settings: {
    get: () => request('/admin/settings'),
    save: (body) => request('/admin/settings', { method: 'PUT', body }),
  },
  resume: {
    upload: (file) => {
      const form = new FormData()
      form.append('file', file)
      return request('/admin/resume', { method: 'POST', form })
    },
    remove: () => request('/admin/resume', { method: 'DELETE' }),
  },

  // Media ---------------------------------------------------------------
  media: {
    list: ({ search = '', kind = '', page = 1 } = {}) => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (kind) params.set('kind', kind)
      params.set('page', String(page))
      return request(`/admin/media?${params.toString()}`)
    },
    upload: (file, { folder = 'general', alt = '' } = {}) => {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', folder)
      form.append('alt', alt)
      return request('/admin/media', { method: 'POST', form })
    },
    update: (id, alt) => request(`/admin/media/${id}`, { method: 'PATCH', body: { alt } }),
    remove: (id) => request(`/admin/media/${id}`, { method: 'DELETE' }),
  },

  // Backup & logs -------------------------------------------------------
  backup: {
    export: (options) => request('/admin/backup', options),
    validate: (content) => request('/admin/backup/validate', { method: 'POST', body: { content } }),
    restore: (content, collections) =>
      request('/admin/backup/restore', {
        method: 'POST',
        body: { confirmation: 'RESTORE', content, ...(collections ? { collections } : {}) },
      }),
  },
  logs: ({ search = '', entity = '', limit = 80 } = {}) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (entity) params.set('entity', entity)
    params.set('limit', String(limit))
    return request(`/admin/logs?${params.toString()}`)
  },

  // Contact -------------------------------------------------------------
  contact: {
    send: (payload) => request('/contact', { method: 'POST', body: payload }),
    messages: () => request('/contact/messages'),
    setStatus: (id, status) => request(`/contact/messages/${id}`, { method: 'PATCH', body: { status } }),
    remove: (id) => request(`/contact/messages/${id}`, { method: 'DELETE' }),
  },
}

export default api
