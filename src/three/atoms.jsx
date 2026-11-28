import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** IBSAM palette — graphite, titanium, neon lime. */
export const PALETTE = {
  lime: '#72ff00',
  limeDim: '#2f7a00',
  limeGlow: '#b8ff7a',
  titanium: '#a6a6a6',
  titaniumLight: '#ededed',
  steel: '#666666',
  graphite: '#050505',
}

/** Normalised pointer tracked on the window, so the canvas stays inert. */
export function usePointer() {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
  return pointer
}

/** 0 → 1 page-scroll progress, read without subscribing to React state. */
export function useScrollProgress() {
  const progress = useRef(0)
  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      progress.current = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return progress
}

/** Fine atmospheric dust. Count is reduced on small screens. */
export function Particles({ count = 260, radius = 6.5, color = PALETTE.lime, opacity = 0.5, speed = 0.018 }) {
  const ref = useRef(null)
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const r = radius * (0.42 + Math.random() * 0.85)
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      array[index * 3] = r * Math.sin(phi) * Math.cos(theta)
      array[index * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.62
      array[index * 3 + 2] = r * Math.cos(phi)
    }
    return array
  }, [count, radius])

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * speed
      ref.current.rotation.x = Math.sin(performance.now() * 0.00004) * 0.05
    }
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.024}
        sizeAttenuation
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/** A line network from explicit point pairs, with correct GPU disposal. */
export function SegmentLines({ pairs, color = PALETTE.lime, opacity = 0.28 }) {
  const geometry = useMemo(() => {
    const points = []
    pairs.forEach(([a, b]) => {
      points.push(new THREE.Vector3(...a), new THREE.Vector3(...b))
    })
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [pairs])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  )
}

export const titaniumMaterial = {
  color: PALETTE.titanium,
  metalness: 1,
  roughness: 0.34,
  envMapIntensity: 1.25,
}

export const polishedTitaniumMaterial = {
  color: PALETTE.titaniumLight,
  metalness: 1,
  roughness: 0.14,
  envMapIntensity: 1.5,
}
