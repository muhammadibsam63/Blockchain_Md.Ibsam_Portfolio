import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import StudioEnvironment from './StudioEnvironment'
import { PALETTE, Particles, SegmentLines, usePointer, useScrollProgress } from './atoms'

const BLOCKS = [
  [-2.2, 0.6, 0.4],
  [0, 0.6, 0],
  [2.2, 0.6, -0.4],
  [-1.1, -0.9, -0.8],
  [1.1, -0.9, -1.2],
  [0, 1.95, -0.9],
]

const LINKS = [
  [0, 1],
  [1, 2],
  [0, 3],
  [2, 4],
  [3, 4],
  [1, 5],
]

const ROUTE = [0, 1, 2, 4, 3, 0]

/** Node graph: blocks, connector rails and transaction signals travelling the network. */
export default function BlockchainLabScene({ mobile = false }) {
  const group = useRef(null)
  const signals = useRef([])
  const pointer = usePointer()
  const scroll = useScrollProgress()

  const pairs = useMemo(() => LINKS.map(([a, b]) => [BLOCKS[a], BLOCKS[b]]), [])
  const signalCount = mobile ? 2 : 3

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y += delta * (0.1 + scroll.current * 0.28)
      group.current.rotation.x += (pointer.current.y * 0.14 - group.current.rotation.x) * delta * 0.9
    }
    signals.current.forEach((signal, index) => {
      if (!signal) return
      const t = (time * 0.22 + index * 0.33) % 1
      const scaled = t * (ROUTE.length - 1)
      const step = Math.floor(scaled)
      const local = scaled - step
      const from = BLOCKS[ROUTE[step]]
      const to = BLOCKS[ROUTE[(step + 1) % ROUTE.length]]
      signal.position.set(
        from[0] + (to[0] - from[0]) * local,
        from[1] + (to[1] - from[1]) * local,
        from[2] + (to[2] - from[2]) * local,
      )
      signal.scale.setScalar(0.85 + Math.sin(time * 4 + index) * 0.15)
    })
  })

  return (
    <>
      <fog attach="fog" args={[PALETTE.graphite, 8, 16]} />
      <StudioEnvironment intensity={0.85} lime={1.25} />
      <ambientLight intensity={0.46} color="#d9ecf8" />
      <directionalLight position={[3, 5, 4]} intensity={1.9} color="#f0f8ff" castShadow={!mobile} />
      <pointLight position={[-3, -2, 2]} intensity={16} color={PALETTE.lime} distance={11} />

      <group ref={group} position={[0, 0, 0]}>
        {BLOCKS.map((position, index) => (
          <Float key={index} speed={1} floatIntensity={0.22} rotationIntensity={0.08}>
            <mesh position={position} castShadow={!mobile}>
              <boxGeometry args={[0.78, 0.78, 0.78]} />
              <meshStandardMaterial
                color={index % 3 === 0 ? '#dae6f0' : '#aab8c6'}
                metalness={0.95}
                roughness={index % 3 === 0 ? 0.18 : 0.4}
                envMapIntensity={1.2}
                transparent
                opacity={0.94}
              />
            </mesh>
            <mesh position={position} scale={0.815}>
              <boxGeometry args={[0.78, 0.78, 0.78]} />
              <meshBasicMaterial color={PALETTE.lime} wireframe transparent opacity={0.24} />
            </mesh>
            <mesh position={[position[0], position[1] - 0.46, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.3, 0.325, 32]} />
              <meshBasicMaterial color={PALETTE.lime} transparent opacity={0.35} side={2} />
            </mesh>
          </Float>
        ))}

        <SegmentLines pairs={pairs} color={PALETTE.lime} opacity={0.34} />

        {Array.from({ length: signalCount }).map((_, index) => (
          <mesh
            key={index}
            ref={(element) => {
              signals.current[index] = element
            }}
          >
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshStandardMaterial
              color={PALETTE.limeGlow}
              emissive={PALETTE.lime}
              emissiveIntensity={3}
              roughness={0.3}
            />
          </mesh>
        ))}

        <Particles count={mobile ? 70 : 180} radius={6} opacity={0.32} />
      </group>
    </>
  )
}
