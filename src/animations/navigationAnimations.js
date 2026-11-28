import { gsap, prefersReducedMotion, setupGsap } from './gsapSetup'

/** Reveals the primary nav once the hero atmosphere has settled. */
export function revealNavigation(root) {
  if (!root || prefersReducedMotion()) return null
  setupGsap()
  return gsap.from(root, { y: -18, opacity: 0, duration: 1, delay: 0.15, ease: 'power3.out' })
}

/** Scroll progress indicator (0 → 1). */
export function initScrollProgress(element) {
  if (!element) return () => {}
  let frame = 0
  const update = () => {
    frame = 0
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0
    element.style.transform = `scaleX(${progress})`
  }
  const onScroll = () => {
    if (frame) return
    frame = window.requestAnimationFrame(update)
  }
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (frame) window.cancelAnimationFrame(frame)
  }
}
