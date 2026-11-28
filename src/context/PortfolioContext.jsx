import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import seedProjects from '../data/projects'
import seedSkills from '../data/skills'
import seedExperience from '../data/experience'
import seedEducation from '../data/education'
import seedCertifications from '../data/certifications'
import seedProfile from '../data/profile'
import siteConfig from '../config/siteConfig'
import api, { ApiError } from '../services/api'
import {
  STORE_KEY,
  downloadJSON,
  isStorageAvailable,
  parsePortfolioImport,
  readJSON,
  removeKey,
  storageFootprint,
  writeJSON,
} from '../services/storageService'
import { uniqueId } from '../utils/format'

const COLLECTIONS = ['projects', 'skills', 'experience', 'education', 'certifications']

export const defaultSettings = {
  siteTitle: siteConfig.meta.defaultTitle,
  siteDescription: siteConfig.meta.description,
  cvAssetId: '',
  cvName: '',
  cvUrl: '',
  footerNote: 'Designed and engineered as a premium digital engineering portfolio.',
}

export function createDefaults() {
  return {
    profile: { ...seedProfile },
    projects: seedProjects.map((project) => ({ ...project })),
    skills: seedSkills.map((skill) => ({ ...skill })),
    experience: seedExperience.map((entry) => ({ ...entry })),
    education: seedEducation.map((entry) => ({ ...entry })),
    certifications: seedCertifications.map((entry) => ({ ...entry })),
    settings: { ...defaultSettings },
    updatedAt: new Date().toISOString(),
  }
}

const PortfolioContext = createContext(null)

/** Keeps the real-screenshot media attached to a server project record. */
function mergeProjectMedia(project, seed) {
  if (!seed) return project
  return {
    ...project,
    thumbnail: project.thumbnail || seed.thumbnail,
    thumbnailAlt: project.thumbnailAlt || seed.thumbnailAlt,
    mediaNote: project.mediaNote || seed.mediaNote,
    gallery: project.gallery?.length ? project.gallery : seed.gallery,
  }
}

function mergeWithDefaults(stored) {
  const defaults = createDefaults()
  if (!stored || typeof stored !== 'object') return defaults
  return {
    profile: { ...defaults.profile, ...(stored.profile || {}) },
    projects: Array.isArray(stored.projects)
      ? stored.projects.map((item) => {
          const seed = defaults.projects.find((project) => project.slug === item.slug)
          return mergeProjectMedia(item, seed)
        })
      : defaults.projects,
    skills: Array.isArray(stored.skills) ? stored.skills : defaults.skills,
    experience: Array.isArray(stored.experience) ? stored.experience : defaults.experience,
    education: Array.isArray(stored.education) ? stored.education : defaults.education,
    certifications: Array.isArray(stored.certifications)
      ? stored.certifications
      : defaults.certifications,
    settings: { ...defaults.settings, ...(stored.settings || {}) },
    updatedAt: stored.updatedAt || defaults.updatedAt,
  }
}

/** Shapes the API payload into the same structure the pages already consume. */
function fromServer(payload) {
  const defaults = createDefaults()
  if (!payload) return { data: defaults, hasContent: false }

  const projects = Array.isArray(payload.projects) ? payload.projects : []
  const hasContent = Boolean(
    projects.length ||
      payload.profile ||
      (Array.isArray(payload.skills) && payload.skills.length) ||
      (Array.isArray(payload.experience) && payload.experience.length) ||
      (Array.isArray(payload.education) && payload.education.length) ||
      (Array.isArray(payload.certifications) && payload.certifications.length),
  )

  return {
    hasContent,
    data: {
      profile: payload.profile ? { ...defaults.profile, ...payload.profile } : defaults.profile,
      projects: projects.length
        ? projects.map((item) =>
            mergeProjectMedia(item, defaults.projects.find((seed) => seed.slug === item.slug)),
          )
        : defaults.projects,
      skills: payload.skills?.length ? payload.skills : defaults.skills,
      experience: payload.experience?.length ? payload.experience : defaults.experience,
      education: payload.education?.length ? payload.education : defaults.education,
      certifications: payload.certifications?.length ? payload.certifications : defaults.certifications,
      settings: { ...defaults.settings, ...(payload.settings || {}) },
      updatedAt: payload.updatedAt || new Date().toISOString(),
    },
  }
}

export function PortfolioProvider({ children }) {
  const [hydrated, setHydrated] = useState(false)
  const [data, setData] = useState(createDefaults)
  const [storageError, setStorageError] = useState('')
  const [footprint, setFootprint] = useState(0)
  const [serverStatus, setServerStatus] = useState('checking')
  const [serverMessage, setServerMessage] = useState('')
  const [apiError, setApiError] = useState('')
  const [needsSeeding, setNeedsSeeding] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const skipPersist = useRef(true)

  // Local cache first so the first paint is instant and offline still works.
  useEffect(() => {
    if (!isStorageAvailable()) {
      setStorageError(
        'This browser is blocking local storage, so the offline copy cannot be saved. Enable site data and reload.',
      )
      setHydrated(true)
      skipPersist.current = true
      return
    }
    const stored = readJSON(STORE_KEY, null)
    if (stored) setData(mergeWithDefaults(stored))
    setFootprint(storageFootprint())
    setHydrated(true)
  }, [])

  const persistLocal = useCallback((next) => {
    const payload = { ...next, updatedAt: new Date().toISOString() }
    const result = writeJSON(STORE_KEY, payload)
    if (!result.ok) {
      setStorageError('Local storage is full. Export your data and remove an uploaded image.')
    } else {
      setStorageError('')
      setFootprint(storageFootprint())
    }
  }, [])

  /** Pulls the published content from MongoDB. Falls back to bundled seeds. */
  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setServerStatus('checking')
      try {
        const response = await api.getContent()
        const { data: next, hasContent } = fromServer(response?.data)

        setServerStatus('online')
        setServerMessage('')
        setNeedsSeeding(!hasContent)
        setLastSyncedAt(new Date().toISOString())

        if (hasContent) {
          setData(next)
          skipPersist.current = false
          persistLocal(next)
        }
        return { ok: true }
      } catch (error) {
        setServerStatus('offline')
        setServerMessage(
          error instanceof ApiError
            ? error.message
            : 'The content API could not be reached.',
        )
        return { ok: false, error: error.message }
      }
    },
    [persistLocal],
  )

  useEffect(() => {
    refresh({ silent: true })
  }, [refresh])

  /**
   * Every open tab re-reads the published content: on focus, when the
   * connection returns and once a minute while visible. Changes saved in the
   * studio therefore reach a visitor on any URL without a hard reload, and
   * never while they are typing in a field.
   */
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== 'visible') return
      const active = document.activeElement
      const typing =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable)
      if (typing) return
      refresh({ silent: true })
    }
    const timer = window.setInterval(sync, 60000)
    window.addEventListener('focus', sync)
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', sync)
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [refresh])

  useEffect(() => {
    if (!hydrated) return
    if (skipPersist.current) {
      skipPersist.current = false
      return
    }
    persistLocal(data)
  }, [data, hydrated, persistLocal])

  const isServer = serverStatus === 'online'

  /** Runs a server mutation and refreshes; surfaces the error without hiding it. */
  const mutate = useCallback(
    async (operation, localUpdater) => {
      if (!isServer) {
        if (localUpdater) localUpdater()
        return { ok: true, mode: 'local' }
      }
      try {
        await operation()
        setApiError('')
        await refresh({ silent: true })
        return { ok: true, mode: 'server' }
      } catch (error) {
        setApiError(error.message || 'The change could not be saved.')
        if (error.status === 401) setServerMessage('Your session expired — sign in again.')
        await refresh({ silent: true })
        return { ok: false, error: error.message, fields: error.fields, mode: 'server' }
      }
    },
    [isServer, refresh],
  )

  const touch = useCallback((updater) => {
    setData((current) => {
      const next = updater(current)
      return { ...next, updatedAt: new Date().toISOString() }
    })
  }, [])

  const updateProfile = useCallback(
    (patch) => {
      touch((current) => ({ ...current, profile: { ...current.profile, ...patch } }))
      return mutate(() => api.profile.save({ ...data.profile, ...patch }))
    },
    [data.profile, mutate, touch],
  )

  const updateSettings = useCallback(
    (patch) => {
      touch((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
      return mutate(() => api.settings.save({ ...data.settings, ...patch }))
    },
    [data.settings, mutate, touch],
  )

  const addItem = useCallback(
    (collection, item) => {
      if (!isServer) {
        const id = item.id || uniqueId(collection.slice(0, -1))
        touch((current) => ({
          ...current,
          [collection]: [{ ...item, id }, ...current[collection]],
        }))
        return Promise.resolve({ ok: true, mode: 'local', id })
      }
      return mutate(() => api.collections.create(collection, item))
    },
    [isServer, mutate, touch],
  )

  const updateItem = useCallback(
    (collection, id, patch) => {
      touch((current) => ({
        ...current,
        [collection]: current[collection].map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }))
      return mutate(() => api.collections.update(collection, id, patch))
    },
    [mutate, touch],
  )

  const removeItem = useCallback(
    (collection, id) => {
      touch((current) => ({
        ...current,
        [collection]: current[collection].filter((item) => item.id !== id),
      }))
      return mutate(() => api.collections.remove(collection, id))
    },
    [mutate, touch],
  )

  const moveItem = useCallback(
    (collection, id, direction) => {
      let orderedIds = []
      touch((current) => {
        const list = [...current[collection]]
        const index = list.findIndex((item) => item.id === id)
        if (index === -1) return current
        const target = index + direction
        if (target < 0 || target >= list.length) return current
        const [moved] = list.splice(index, 1)
        list.splice(target, 0, moved)
        orderedIds = list.map((item) => item.id)
        return { ...current, [collection]: list }
      })
      if (!orderedIds.length) return Promise.resolve({ ok: true })
      return mutate(() => api.collections.reorder(collection, orderedIds))
    },
    [mutate, touch],
  )

  /**
   * Publishes the full bundled dataset to MongoDB.
   *
   * It deliberately starts from the bundled seeds rather than the current
   * view: on a half-filled database the view can contain only one project, and
   * importing that would silently drop the rest of the archive. Custom records
   * that are not part of the bundle are preserved and appended.
   */
  const publishBundle = useCallback(async () => {
    if (!isServer) return { ok: false, error: 'The API is offline.' }
    const defaults = createDefaults()
    const strip = (items) => items.map(({ id, ...rest }) => rest)
    const extras = (collection, identify) =>
      data[collection].filter(
        (item) => !defaults[collection].some((seed) => identify(seed) === identify(item)),
      )

    const content = {
      projects: [...strip(defaults.projects), ...strip(extras('projects', (item) => item.slug))],
      skills: [...strip(defaults.skills), ...strip(extras('skills', (item) => item.name))],
      experience: [
        ...strip(defaults.experience),
        ...strip(extras('experience', (item) => item.title)),
      ],
      education: [...strip(defaults.education), ...strip(extras('education', (item) => item.title))],
      certifications: [
        ...strip(defaults.certifications),
        ...strip(extras('certifications', (item) => item.title)),
      ],
      profile: data.profile,
      settings: data.settings,
    }
    try {
      await api.backup.restore(content)
      await refresh({ silent: true })
      return { ok: true, counts: { projects: content.projects.length, skills: content.skills.length } }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  }, [data, isServer, refresh])

  const resetAll = useCallback(() => {
    removeKey(STORE_KEY)
    skipPersist.current = false
    setData(createDefaults())
    setStorageError('')
  }, [])

  const exportData = useCallback(async () => {
    try {
      const blob = await api.backup.export()
      const text = JSON.stringify(blob, null, 2)
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `ibsam-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return { ok: true }
    } catch {
      downloadJSON({ ...data, exportedAt: new Date().toISOString() }, 'ibsam-portfolio-export.json')
      return { ok: true, mode: 'local' }
    }
  }, [data])

  const importData = useCallback((text) => {
    const defaults = createDefaults()
    const result = parsePortfolioImport(text, defaults)
    if (!result.ok) return result
    skipPersist.current = false
    setData({ ...result.data, updatedAt: new Date().toISOString() })
    return { ok: true }
  }, [])

  const projects = useMemo(
    () => [...data.projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    [data.projects],
  )

  const getProject = useCallback(
    (slug) => data.projects.find((project) => project.slug === slug),
    [data.projects],
  )

  const value = useMemo(
    () => ({
      ...data,
      projects,
      hydrated,
      storageError,
      footprint,
      updateProfile,
      updateSettings,
      addItem,
      updateItem,
      removeItem,
      moveItem,
      resetAll,
      exportData,
      importData,
      getProject,
      collections: COLLECTIONS,
      // backend state
      source: isServer ? 'server' : 'local',
      isServer,
      serverStatus,
      serverMessage,
      apiError,
      clearApiError: () => setApiError(''),
      needsSeeding,
      lastSyncedAt,
      refresh,
      publishBundle,
    }),
    [
      data,
      projects,
      hydrated,
      storageError,
      footprint,
      updateProfile,
      updateSettings,
      addItem,
      updateItem,
      removeItem,
      moveItem,
      resetAll,
      exportData,
      importData,
      getProject,
      isServer,
      serverStatus,
      serverMessage,
      apiError,
      needsSeeding,
      lastSyncedAt,
      refresh,
      publishBundle,
    ],
  )

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
}

export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (!context) throw new Error('usePortfolio must be used inside PortfolioProvider')
  return context
}

export default PortfolioContext
