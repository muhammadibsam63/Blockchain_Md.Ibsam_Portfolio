import { gsap, ScrollTrigger, prefersReducedMotion, setupGsap } from './gsapSetup'
import { splitWords } from './textReveal'

/** Counts a number element up when it scrolls into view. */
export function animateCounter(element, duration = 1.2) {
  if (!element) return
  const target = Number(element.dataset.count || element.textContent || 0)
  if (!Number.isFinite(target)) return
  const pad = element.dataset.pad === 'true'
  const render = (value) => {
    element.textContent = pad ? String(Math.round(value)).padStart(2, '0') : String(Math.round(value))
  }
  if (prefersReducedMotion()) {
    render(target)
    return
  }
  const state = { value: 0 }
  render(0)
  gsap.to(state, {
    value: target,
    duration,
    ease: 'power2.out',
    onUpdate: () => render(state.value),
    scrollTrigger: { trigger: element, start: 'top 92%', once: true },
  })
}

/**
 * Page-level cinema: masked image reveals, staged line reveals, counters and
 * parallax. Every tween is a `from`/`fromTo`, so content stays visible if the
 * animation never runs.
 */
export function initCinematic(root) {
  if (!root) return () => {}
  setupGsap()
  if (prefersReducedMotion()) return () => {}

  const ctx = gsap.context(() => {
    root.querySelectorAll('[data-cine-heading]').forEach((heading) => {
      if (heading.dataset.split === 'true') return
      const words = splitWords(heading)
      gsap.from(words, {
        yPercent: 118,
        opacity: 0,
        duration: 1.08,
        stagger: 0.045,
        ease: 'power4.out',
        immediateRender: false,
      })
    })

    root.querySelectorAll('[data-cine-mask]').forEach((element, index) => {
      gsap.fromTo(
        element,
        { clipPath: 'inset(0% 0% 100% 0%)', y: 30 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          duration: 1.35,
          delay: 0.06 * index,
          ease: 'power4.inOut',
          immediateRender: false,
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        },
      )
    })

    root.querySelectorAll('[data-cine-stage]').forEach((element, index) => {
      gsap.from(element, {
        opacity: 0,
        y: 48,
        scale: 0.97,
        duration: 1.4,
        delay: 0.05 * index,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: element, start: 'top 90%', once: true },
      })
    })

    root.querySelectorAll('[data-count]').forEach((element) => animateCounter(element))

    root.querySelectorAll('[data-cine-parallax]').forEach((element) => {
      const depth = Number(element.dataset.cineParallax) || 30
      gsap.to(element, {
        y: -depth,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })
  }, root)

  return () => ctx.revert()
}

/** Cascading entrance for the closing scene. */
export function footerEntrance(root) {
  if (!root) return () => {}
  setupGsap()
  if (prefersReducedMotion()) return () => {}

  const ctx = gsap.context(() => {
    gsap.from('[data-footer="wordmark"] .wordmark__layer', {
      yPercent: 105,
      opacity: 0,
      duration: 1.5,
      stagger: 0.07,
      ease: 'power4.out',
      immediateRender: false,
      scrollTrigger: { trigger: root, start: 'top 92%', once: true },
    })
    gsap.from('[data-footer="cta"] > *', {
      y: 26,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: { trigger: '[data-footer="cta"]', start: 'top 94%', once: true },
    })
  }, root)

  return () => ctx.revert()
}

/**
 * Scroll-driven horizontal editorial sequence. Only engaged above 1024px and
 * only when motion is allowed; otherwise the track is a normal scrollable rail.
 */
export function horizontalSequence(section, track) {
  if (!section || !track) return () => {}
  setupGsap()
  if (prefersReducedMotion() || window.innerWidth < 1025) return () => {}

  const ctx = gsap.context(() => {
    const distance = track.scrollWidth - section.clientWidth
    if (distance <= 24) return
    gsap.to(track, {
      x: -distance,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: `+=${distance + 240}`,
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    })
  }, section)

  return () => ctx.revert()
}

/** Rotates a DOM element with scroll progress (used by the footer and rails). */
export function scrollRotation(element, degrees = 24) {
  if (!element) return null
  setupGsap()
  if (prefersReducedMotion()) return null
  return gsap.fromTo(
    element,
    { rotation: -degrees / 2 },
    {
      rotation: degrees / 2,
      ease: 'none',
      scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
}

export { ScrollTrigger }
