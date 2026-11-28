import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false

/** Registers ScrollTrigger once for the whole app. */
export function setupGsap() {
  if (registered) return { gsap, ScrollTrigger }
  gsap.registerPlugin(ScrollTrigger)
  gsap.defaults({ ease: 'power3.out', duration: 0.9 })
  ScrollTrigger.config({ ignoreMobileResize: true })
  registered = true
  return { gsap, ScrollTrigger }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function refreshScroll() {
  setupGsap()
  ScrollTrigger.refresh()
}

/**
 * Resolves once the browser has actually painted two frames. A backgrounded,
 * occluded or throttled tab never resolves it, which is the point: animation
 * start states must not be applied in a document that is not painting, or the
 * content stays hidden forever.
 */
export function whenPaintable(callback) {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    return () => {}
  }
  let cancelled = false
  const run = () => {
    if (cancelled) return
    cancelled = true
    callback()
  }
  const first = window.requestAnimationFrame(() => {
    window.requestAnimationFrame(run)
  })
  return () => {
    cancelled = true
    window.cancelAnimationFrame(first)
  }
}

/**
 * Failsafe for above-the-fold choreography. If a timeline stops advancing for
 * 1.5s while unfinished (a starved or suspended ticker), it is jumped to its
 * final state so no content can be left invisible.
 */
export function guardStall(timeline, { idle = 1500, tick = 300 } = {}) {
  if (!timeline) return () => {}
  let last = -1
  let since = Date.now()
  const interval = window.setInterval(() => {
    const progress = timeline.progress()
    if (progress >= 1) {
      window.clearInterval(interval)
      return
    }
    if (Math.abs(progress - last) > 0.001) {
      last = progress
      since = Date.now()
      return
    }
    if (Date.now() - since > idle) {
      timeline.progress(1)
      window.clearInterval(interval)
    }
  }, tick)
  return () => window.clearInterval(interval)
}

export { gsap, ScrollTrigger }
