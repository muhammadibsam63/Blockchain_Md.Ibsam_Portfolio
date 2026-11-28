import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger, setupGsap, prefersReducedMotion } from './gsapSetup'

/**
 * Route changes reset scroll and kill stale ScrollTriggers left by the previous
 * page before the new page mounts its own animation context.
 */
export function useRouteTransition() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    setupGsap()
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''))
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80)
    return () => window.clearTimeout(id)
  }, [pathname, hash])
}

export function killScrollTriggers() {
  setupGsap()
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
}
