import { useEffect, useRef } from 'react'
import { gsap } from '../../animations/gsapSetup'
import { prefersReducedMotion } from '../../animations/gsapSetup'

/**
 * Dimensional frame stack. The child planes sit at different depths and lean
 * with the pointer; the front plane holds the content. Purely CSS transforms,
 * so it degrades to a flat panel when motion is reduced or WebGL is absent.
 */
export default function DepthFrame({ children, intensity = 8, className = '', label }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    if (prefersReducedMotion() || window.matchMedia('(hover: none)').matches) return undefined

    gsap.set(element, { transformPerspective: 1200, transformStyle: 'preserve-3d' })
    const setX = gsap.quickTo(element, 'rotationX', { duration: 0.8, ease: 'power3.out' })
    const setY = gsap.quickTo(element, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const setZ = gsap.quickTo(element.querySelector('[data-depth-front]'), 'z', {
      duration: 0.8,
      ease: 'power3.out',
    })

    const onMove = (event) => {
      const rect = element.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      setY(px * intensity * 2)
      setX(-py * intensity * 2)
      setZ(40)
    }
    const onLeave = () => {
      setX(0)
      setY(0)
      setZ(0)
    }

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', onLeave)
    return () => {
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(element)
    }
  }, [intensity])

  return (
    <div className={`depth-frame ${className}`} ref={ref}>
      <span className="depth-frame__plate depth-frame__plate--back" aria-hidden="true" />
      <span className="depth-frame__plate depth-frame__plate--mid" aria-hidden="true" />
      {label ? <span className="depth-frame__label mono">{label}</span> : null}
      <div className="depth-frame__front" data-depth-front>
        {children}
      </div>
      <span className="depth-frame__corners" aria-hidden="true" />
    </div>
  )
}
