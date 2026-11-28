import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import StudioEnvironment from './StudioEnvironment'
import { PALETTE, Particles, SegmentLines, usePointer, useScrollProgress } from './atoms'

/**
 * Technical capability graph: one hub, named satellites and animated edges.
 * Geometry is deliberately different from the hero sculpture — a flat network
 * topology rather than an architectural stack.
 */
const NODES = [
  { p: [0, 0, 0], r: 0.42, hub: true },
  { p: [-2.05, 0.55, 0.4], r: 0.2 },
  { p: [2.1, 0.3, -0.2], r: 0.22 },
  { p: [-1.35, -1.15, -0.5], r: 0.17 },
  { p: [1.5, -1.28, 0.5], r: 0.16 },
  { p: [0.15, 1.72, -0.6], r: 0.19 },
  { p: [-2.6, -0.75, -1.1], r: 0.13 },
  { p: [2.75, -0.85, -0.9], r: 0.12 },
  { p: [0.55, -2.05, 0.15], r: 0.14 },
]

const LINKS = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 6], [1, 5], [2, 7], [2, 5], [3, 8], [4, 8], [3, 6], [4, 7], [0, 8],
]

function Signal({ from, to, offset }) {
  const ref = useRef(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = (state.clock.elapsedTime * 0.22 + offset) % 1
    ref.current.position.set(
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
    )
    const pulse = 0.7 + Math.sin(state.clock.elapsedTime * 3 + offset * 6) * 0.3
    ref.current.scale.setScalar(pulse)
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.045, 10, 10]} />
      <meshStandardMaterial
        color={PALETTE.limeGlow}
        emissive={PALETTE.lime}
        emissiveIntensity={3}
        roughness={0.3}
      />
    </mesh>
  )
}

export default function SkillsScene({ mobile = false }) {
  const group = useRef(null)
  const hovered = useRef(null)
  const pointer = usePointer()
  const scroll = useScrollProgress()

  const pairs = useMemo(() => LINKS.map(([a, b]) => [NODES[a].p, NODES[b].p]), [])

  useFrame((state, delta) => {
    if (!group.current) return
    const damp = Math.min(1, delta * 1.2)
    group.current.rotation.y += delta * (0.1 + scroll.current * 0.35)
    group.current.rotation.x += (pointer.current.y * 0.18 - group.current.rotation.x) * damp
    group.current.rotation.z += (pointer.current.x * 0.05 - group.current.rotation.z) * damp
    if (hovered.current) {
      const target = 1.18 + Math.sin(state.clock.elapsedTime * 2.4) * 0.05
      hovered.current.scale.setScalar(
        hovered.current.scale.x + (target - hovered.current.scale.x) * Math.min(1, delta * 4),
      )
    }
  })

  return (
    <>
      <fog attach="fog" args={[PALETTE.graphite, 7, 15]} />
      <StudioEnvironment intensity={0.8} lime={1.2} />
      <ambientLight intensity={0.4} color="#d7e8f4" />
      <directionalLight position={[3, 4, 4]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-2.4, -1.6, 2.4]} intensity={16} distance={10} color={PALETTE.lime} />

      <group ref={group}>
        <SegmentLines pairs={pairs} color={PALETTE.lime} opacity={0.3} />

        {NODES.map((node, index) => (
          <Float
            key={index}
            speed={1 + index * 0.05}
            rotationIntensity={node.hub ? 0.4 : 0.18}
            floatIntensity={node.hub ? 0.35 : 0.22}
          >
            <group
              position={node.p}
              ref={index === 1 ? hovered : undefined}
            >
              <mesh>
                {node.hub ? (
                  <icosahedronGeometry args={[node.r, 1]} />
                ) : (
                  <octahedronGeometry args={[node.r, 0]} />
                )}
                <meshStandardMaterial
                  color={node.hub ? PALETTE.lime : PALETTE.titaniumLight}
                  metalness={node.hub ? 0.4 : 1}
                  roughness={node.hub ? 0.25 : 0.3}
                  emissive={node.hub ? PALETTE.limeDim : '#000000'}
                  emissiveIntensity={node.hub ? 0.8 : 0}
                  envMapIntensity={1.3}
                  flatShading
                />
              </mesh>
              <mesh scale={node.hub ? 1.5 : 1.7}>
                {node.hub ? (
                  <icosahedronGeometry args={[node.r, 0]} />
                ) : (
                  <octahedronGeometry args={[node.r, 0]} />
                )}
                <meshBasicMaterial
                  color={PALETTE.lime}
                  wireframe
                  transparent
                  opacity={node.hub ? 0.35 : 0.18}
                />
              </mesh>
            </group>
          </Float>
        ))}

        {LINKS.slice(0, 6).map(([a, b], index) => (
          <Signal key={index} from={NODES[a].p} to={NODES[b].p} offset={index * 0.17} />
        ))}
      </group>

      <Particles count={mobile ? 60 : 160} radius={6} opacity={0.3} />
    </>
  )
}
