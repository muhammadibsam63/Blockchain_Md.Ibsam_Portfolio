import { useCallback, useEffect, useState } from 'react'
import { createAssetUrl } from '../services/indexedDBService'
import { toAssetRef } from '../utils/format'

/**
 * Resolves a stored image reference ("idb:<id>" or a /public path) into a
 * displayable URL. Object URLs are revoked on cleanup.
 */
export function useAssetUrl(value) {
  const [url, setUrl] = useState(() => {
    const ref = toAssetRef(value)
    return ref?.source === 'public' ? ref.path : null
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    const ref = toAssetRef(value)
    if (!ref) {
      setUrl(null)
      return undefined
    }
    if (ref.source === 'public') {
      setUrl(ref.path)
      return undefined
    }
    let active = true
    let created = null
    createAssetUrl(ref.id)
      .then((result) => {
        if (!active) {
          if (result) URL.revokeObjectURL(result)
          return
        }
        created = result
        if (!result) setError('The stored image could not be read from this browser.')
        setUrl(result)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not read the stored image.')
      })
    return () => {
      active = false
      if (created) URL.revokeObjectURL(created)
    }
  }, [value])

  return { url, error }
}

/** Tracks a media query, SSR-safe. */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })
  useEffect(() => {
    const list = window.matchMedia(query)
    const handler = (event) => setMatches(event.matches)
    setMatches(list.matches)
    list.addEventListener('change', handler)
    return () => list.removeEventListener('change', handler)
  }, [query])
  return matches
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/** Locks page scroll (mobile menu, lightbox, dialogs). */
export function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [locked])
}

/** Calls a handler on Escape. */
export function useEscape(handler, active = true) {
  const stable = useCallback(handler, [handler])
  useEffect(() => {
    if (!active) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') stable(event)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stable, active])
}
