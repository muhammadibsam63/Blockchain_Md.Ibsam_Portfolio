import { gsap, prefersReducedMotion, setupGsap, whenPaintable, guardStall } from './gsapSetup'
import { splitWords } from './textReveal'

/**
 * The homepage choreography:
 * environment → sculpture → portrait → headline → role → intro → CTAs →
 * socials → scroll indicator.
 *
 * Safety contract: start states are only applied once the document has painted
 * a frame, and a stall guard forces the final state if the ticker stops. If the
 * tab never paints (throttled, hidden, GPU stalled), no tween is created and
 * the hero simply renders in its final, fully visible state.
 */
export function createHeroTimeline(root) {
  if (!root) return null
  setupGsap()
  if (prefersReducedMotion()) return null

  let timeline = null
  let stopGuard = () => {}
  let deadline = 0

  const cancelGate = whenPaintable(() => {
    timeline = buildTimeline(root)
    if (!timeline) return
    timeline.play(0)
    stopGuard = guardStall(timeline)
    // Absolute deadline: the hero may never stay hidden. If the ticker stalls on
    // a starved device, the final state is forced within two seconds.
    deadline = window.setTimeout(() => timeline && timeline.progress(1), 2200)
  })

  return {
    timeline,
    kill() {
      cancelGate()
      stopGuard()
      window.clearTimeout(deadline)
      timeline?.kill()
    },
  }
}

function buildTimeline(root) {
  const heading = root.querySelector('[data-hero="heading"]')
  const preSplit = heading ? Array.from(heading.querySelectorAll('[data-word-span]')) : []
  const words = preSplit.length ? preSplit : heading ? splitWords(heading) : []
  const portrait = root.querySelector('[data-hero="portrait"]')
  const staggers = {
    role: root.querySelectorAll('[data-hero="role"] > *'),
    intro: root.querySelectorAll('[data-hero="intro"]'),
    ctas: root.querySelectorAll('[data-hero="cta"] > *'),
    socials: root.querySelectorAll('[data-hero="social"]'),
    meta: root.querySelectorAll('[data-hero="meta-line"]'),
  }

  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })

  // 1.5s total: the composition is legible before the eye has finished reading
  // the first line. Everything below is a `from`, so the final state is the
  // authored CSS state and content is never permanently hidden.
  timeline
    .from(
      '[data-hero="stage"]',
      { opacity: 0, scale: 0.97, duration: 1.1, ease: 'power2.out' },
      0,
    )
    .from('[data-hero="eyebrow"]', { y: 10, opacity: 0, duration: 0.55 }, 0.05)

  if (portrait) {
    timeline.fromTo(
      portrait,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power3.inOut' },
      0.1,
    )
  }

  if (words.length) {
    timeline.from(
      words,
      { yPercent: 112, duration: 0.8, stagger: 0.045, ease: 'power4.out' },
      0.24,
    )
  }

  timeline
    .from('[data-hero="tag"]', { opacity: 0, y: 8, stagger: 0.08, duration: 0.5 }, 0.55)
    .from(staggers.role, { y: 12, opacity: 0, stagger: 0.04, duration: 0.45 }, 0.52)
    .from(staggers.intro, { y: 14, opacity: 0, duration: 0.55 }, 0.6)
    .from(staggers.ctas, { y: 12, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.68)
    .from(staggers.socials, { opacity: 0, stagger: 0.04, duration: 0.4 }, 0.78)
    .from(staggers.meta, { opacity: 0, duration: 0.4 }, 0.82)
    .from('[data-hero="scroll"]', { opacity: 0, duration: 0.4 }, 0.9)

  return timeline
}

/** Slow ambient drift applied to floating stage tags. */
export function createFloatingDrift(elements) {
  if (!elements || !elements.length || prefersReducedMotion()) return null
  return gsap.to(elements, {
    y: '+=8',
    duration: 3.2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
    stagger: 0.6,
  })
}
