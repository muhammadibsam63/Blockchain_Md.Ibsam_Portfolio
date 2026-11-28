import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import ErrorBoundary from '../components/common/ErrorBoundary'

export function webglAvailable() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

/**
 * Pauses the render loop when the canvas leaves the viewport or the tab is
 * hidden, and restores it on return. Saves GPU and battery on long pages.
 */
function FrameGate({ still }) {
  const gl = useThree((state) => state.gl)
  const setFrameloop = useThree((state) => state.setFrameloop)

  useEffect(() => {
    const canvas = gl.domElement
    if (!canvas || typeof setFrameloop !== 'function') return undefined
    let inView = true
    let pageVisible = !document.hidden

    const sync = () => {
      const active = inView && pageVisible
      setFrameloop(active ? (still ? 'demand' : 'always') : 'never')
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting
              sync()
            },
            { rootMargin: '180px' },
          )
        : null
    observer?.observe(canvas)

    const onVisibility = () => {
      pageVisible = !document.hidden
      sync()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [gl, setFrameloop, still])

  return null
}

/**
 * Shared Canvas boundary. The wrapper is pointer-events:none, so a scene can
 * never intercept scrolling, text selection or a link click. Scenes read the
 * pointer from a window listener instead of canvas events.
 */
export default function SceneCanvas({
  children,
  camera = { position: [0, 0, 6], fov: 40 },
  className = '',
  fallback = null,
  dpr,
  still = false,
  shadows = true,
  label = 'Interactive 3D scene',
}) {
  const supported = useMemo(webglAvailable, [])
  const [failed, setFailed] = useState(false)
  const mountRef = useRef(true)

  useEffect(() => {
    mountRef.current = true
    return () => {
      mountRef.current = false
    }
  }, [])

  if (!supported || failed) {
    return (
      <div className={className} role="img" aria-label={`${label} (static fallback)`}>
        {fallback}
      </div>
    )
  }

  return (
    <div className={`scene-root ${className}`} aria-hidden="true">
      <ErrorBoundary fallback={() => <div className={className}>{fallback}</div>}>
        <Canvas
          aria-hidden="true"
          dpr={dpr || [1, 1.75]}
          shadows={shadows}
          frameloop={still ? 'demand' : 'always'}
          camera={camera}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: false,
          }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.setClearAlpha(0)
          }}
          onError={() => setFailed(true)}
        >
          <FrameGate still={still} />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  )
}
