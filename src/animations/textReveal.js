import { gsap, ScrollTrigger, prefersReducedMotion, setupGsap } from './gsapSetup'

/**
 * Splits a heading into word spans without destroying accessibility:
 * the original string is exposed on aria-label and each span is aria-hidden.
 */
export function splitWords(element) {
  if (!element || element.dataset.split === 'true') return []
  const text = element.textContent.trim()
  element.setAttribute('aria-label', text)
  element.dataset.split = 'true'
  const words = text.split(/\s+/)
  element.textContent = ''
  return words.map((word) => {
    const outer = document.createElement('span')
    outer.className = 'word'
    outer.setAttribute('aria-hidden', 'true')
    const inner = document.createElement('span')
    inner.textContent = word
    outer.appendChild(inner)
    element.appendChild(outer)
    element.appendChild(document.createTextNode(' '))
    return inner
  })
}

/** Word-by-word scroll reveal for editorial headings. */
export function revealHeading(element, options = {}) {
  if (!element) return null
  setupGsap()
  const words = splitWords(element)
  if (!words.length) return null
  if (prefersReducedMotion()) {
    gsap.set(words, { yPercent: 0, opacity: 1 })
    return null
  }
  return gsap.from(words, {
    yPercent: 118,
    opacity: 0,
    duration: 1.05,
    stagger: 0.045,
    ease: 'power4.out',
    // A scroll trigger must not hide its target before it fires, so a stalled
    // ticker can never leave the heading invisible.
    immediateRender: !options.scroll,
    scrollTrigger: options.scroll
      ? { trigger: element, start: 'top 85%', once: true }
      : undefined,
    delay: options.delay || 0,
  })
}

/** Generic character-free text fade used for supporting copy. */
export function revealLines(elements, options = {}) {
  setupGsap()
  const list = Array.from(elements || [])
  if (!list.length) return null
  if (prefersReducedMotion()) return null
  return gsap.from(list, {
    y: options.distance ?? 26,
    opacity: 0,
    duration: 0.9,
    stagger: options.stagger ?? 0.08,
    delay: options.delay ?? 0,
    ease: 'power3.out',
    immediateRender: !options.trigger,
    scrollTrigger: options.trigger
      ? { trigger: options.trigger, start: 'top 82%', once: true }
      : undefined,
  })
}

export function createSectionReveals(root) {
  setupGsap()
  if (!root || prefersReducedMotion()) return
  const headings = root.querySelectorAll('[data-reveal-heading]')
  headings.forEach((heading) => {
    revealHeading(heading, { scroll: true })
  })

  const groups = new Map()
  root.querySelectorAll('[data-reveal-group]').forEach((group) => {
    const key = group.dataset.revealGroup
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(group)
  })
  groups.forEach((items) => {
    gsap.from(items, {
      y: 28,
      opacity: 0,
      duration: 0.95,
      stagger: 0.09,
      ease: 'power3.out',
      immediateRender: false,
      scrollTrigger: { trigger: items[0], start: 'top 88%', once: true },
    })
  })

  root.querySelectorAll('[data-reveal-line]').forEach((line) => {
    gsap.fromTo(
      line,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 1.2,
        ease: 'power3.inOut',
        immediateRender: false,
        scrollTrigger: { trigger: line, start: 'top 92%', once: true },
      },
    )
  })

  root.querySelectorAll('[data-parallax]').forEach((element) => {
    const strength = Number(element.dataset.parallax) || 40
    gsap.to(element, {
      y: -strength,
      ease: 'none',
      scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: true },
    })
  })
}

export function cleanupScrollTriggers() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
}
