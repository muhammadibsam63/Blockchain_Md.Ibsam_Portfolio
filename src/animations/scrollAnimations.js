import { gsap, prefersReducedMotion, setupGsap } from './gsapSetup'
import { createSectionReveals } from './textReveal'
import { revealAllImages } from './imageReveal'

/** One entry point used by pages that want the standard scroll language. */
export function initPageAnimations(root) {
  if (!root) return () => {}
  setupGsap()
  if (prefersReducedMotion()) return () => {}

  const ctx = gsap.context(() => {
    createSectionReveals(root)
    revealAllImages(root)
  }, root)

  return () => ctx.revert()
}

/** Draws a vertical timeline line as the reader scrolls. */
export function drawTimeline(root) {
  if (!root) return () => {}
  setupGsap()
  if (prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    const items = root.querySelectorAll('.timeline__item')
    items.forEach((item) => {
      gsap.from(item, {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 88%',
          once: true,
          onEnter: () => item.classList.add('is-visible'),
        },
      })
    })
  }, root)
  return () => ctx.revert()
}

/** Horizontal scroll for the selected-work rail on wide screens. */
export function initHorizontalRail(section, track) {
  if (!section || !track) return () => {}
  setupGsap()
  if (prefersReducedMotion() || window.innerWidth < 1025) return () => {}

  const ctx = gsap.context(() => {
    const distance = track.scrollWidth - section.clientWidth
    if (distance <= 0) return
    gsap.to(track, {
      x: -distance,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: `+=${distance + 200}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    })
  }, section)

  return () => ctx.revert()
}
