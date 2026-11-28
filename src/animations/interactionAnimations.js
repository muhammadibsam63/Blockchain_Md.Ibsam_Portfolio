import { gsap, prefersReducedMotion } from './gsapSetup'

/**
 * Magnetic buttons: the element leans toward the pointer, then settles back.
 * Disabled for touch and reduced-motion users; never blocks the click target.
 */
export function attachMagnetic(element, strength = 0.22) {
  if (!element) return () => {}
  if (prefersReducedMotion() || window.matchMedia('(hover: none)').matches) return () => {}

  const xTo = gsap.quickTo(element, 'x', { duration: 0.5, ease: 'power3.out' })
  const yTo = gsap.quickTo(element, 'y', { duration: 0.5, ease: 'power3.out' })

  const onMove = (event) => {
    const rect = element.getBoundingClientRect()
    const relX = event.clientX - (rect.left + rect.width / 2)
    const relY = event.clientY - (rect.top + rect.height / 2)
    xTo(relX * strength)
    yTo(relY * strength)
  }
  const onLeave = () => {
    xTo(0)
    yTo(0)
  }

  element.addEventListener('pointermove', onMove)
  element.addEventListener('pointerleave', onLeave)
  return () => {
    element.removeEventListener('pointermove', onMove)
    element.removeEventListener('pointerleave', onLeave)
    gsap.killTweensOf(element)
  }
}

/** Card depth: tracks the pointer as a very small rotation, not a 3D tilt show. */
export function attachCardDepth(element, max = 3) {
  if (!element) return () => {}
  if (prefersReducedMotion() || window.matchMedia('(hover: none)').matches) return () => {}

  const rotX = gsap.quickTo(element, 'rotationX', { duration: 0.7, ease: 'power3.out' })
  const rotY = gsap.quickTo(element, 'rotationY', { duration: 0.7, ease: 'power3.out' })
  gsap.set(element, { transformPerspective: 1000 })

  const onMove = (event) => {
    const rect = element.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    rotY(px * max * 2)
    rotX(-py * max * 2)
  }
  const onLeave = () => {
    rotX(0)
    rotY(0)
  }
  element.addEventListener('pointermove', onMove)
  element.addEventListener('pointerleave', onLeave)
  return () => {
    element.removeEventListener('pointermove', onMove)
    element.removeEventListener('pointerleave', onLeave)
    gsap.killTweensOf(element)
  }
}
