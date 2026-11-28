import { gsap, prefersReducedMotion, setupGsap } from './gsapSetup'

export function revealCards(container) {
  if (!container) return () => {}
  setupGsap()
  if (prefersReducedMotion()) return () => {}
  const cards = container.querySelectorAll('[data-card]')
  if (!cards.length) return () => {}
  const tween = gsap.from(cards, {
    opacity: 0,
    y: 34,
    duration: 0.85,
    stagger: 0.07,
    ease: 'power3.out',
    // Cards are never pre-hidden: with a scroll trigger they animate from the
    // hidden state only when they are about to enter the viewport.
    immediateRender: false,
    scrollTrigger: { trigger: container, start: 'top 92%', once: true },
  })
  return () => tween.kill()
}

export function staggerFilters(elements) {
  if (!elements?.length || prefersReducedMotion()) return null
  setupGsap()
  return gsap.from(elements, { opacity: 0, y: 8, duration: 0.5, stagger: 0.02, ease: 'power2.out' })
}
