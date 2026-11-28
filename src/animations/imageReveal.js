import { gsap, prefersReducedMotion, setupGsap } from './gsapSetup'

/** Elegant clip-path curtain reveal for imagery and media frames. */
export function revealImage(element, options = {}) {
  if (!element) return null
  setupGsap()
  if (prefersReducedMotion()) {
    gsap.set(element, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 })
    return null
  }
  const inner = element.querySelector('img, svg, [data-reveal-inner]')
  const timeline = gsap.timeline({
    delay: options.delay || 0,
    scrollTrigger: options.scroll
      ? { trigger: element, start: 'top 88%', once: true }
      : undefined,
  })
  timeline.fromTo(
    element,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.25,
      ease: 'power4.inOut',
      immediateRender: false,
    },
  )
  if (inner) {
    timeline.fromTo(
      inner,
      { scale: 1.16 },
      { scale: 1, duration: 1.5, ease: 'power3.out', immediateRender: false },
      0.05,
    )
  }
  return timeline
}

export function revealAllImages(root) {
  if (!root) return
  root.querySelectorAll('[data-reveal-image]').forEach((element) => {
    revealImage(element, { scroll: true })
  })
}
