import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import StudioEnvironment from './StudioEnvironment'
import { PALETTE, Particles, SegmentLines, usePointer, useScrollProgress } from './atoms'

const CATEGORY_ACCENT = {
  DeFi: 'grid',
  NFT: 'sculpture',
  Wallets: 'precision',
  'Smart Contracts': 'contract',
  'Blockchain Tools': 'nodes',
  'Web3 Applications': 'arch',
  Other: 'grid',
}

const metal = {
  color: PALETTE.titanium,
  metalness: 1,
  roughness: 0.28,
  envMapIntensity: 1.4,
}

/** DeFi — nested liquidity cage. */
function GridComposition() {
  const cage = useRef(null)
  useFrame((_, delta) => {
    if (cage.current) {
      cage.current.rotation.y += delta * 0.24
      cage.current.rotation.x += delta * 0.08
    }
  })
  return (
    <group ref={cage}>
      <mesh>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshBasicMaterial color={PALETTE.lime} wireframe transparent opacity={0.32} />
      </mesh>
      <mesh rotation={[0.6, 0.4, 0]} scale={0.72}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshBasicMaterial color={PALETTE.titaniumLight} wireframe transparent opacity={0.22} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial {...metal} flatShading />
      </mesh>
    </group>
  )
}

/** Smart contract — stacked execution layers. */
function ContractComposition() {
  const layers = [0, 1, 2, 3, 4]
  return (
    <group>
      {layers.map((index) => (
        <mesh
          key={index}
          position={[0, (index - 2) * 0.34, 0]}
          rotation={[0, index * 0.22, 0]}
          castShadow
        >
          <boxGeometry args={[1.7 - index * 0.14, 0.12, 1.1 - index * 0.08]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? PALETTE.titaniumLight : PALETTE.titanium}
            metalness={1}
            roughness={index % 2 === 0 ? 0.2 : 0.42}
            envMapIntensity={1.3}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.16, 64]} />
        <meshBasicMaterial color={PALETTE.lime} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** Wallet — precision instrument. */
function PrecisionComposition() {
  const needle = useRef(null)
  useFrame((state) => {
    if (needle.current) needle.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6) * 0.7
  })
  return (
    <group>
      <mesh>
        <torusGeometry args={[1.32, 0.02, 8, 120]} />
        <meshStandardMaterial color={PALETTE.titaniumLight} metalness={1} roughness={0.2} />
      </mesh>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[1.06, 0.008, 8, 120]} />
        <meshStandardMaterial
          color={PALETTE.lime}
          emissive={PALETTE.lime}
          emissiveIntensity={0.9}
          metalness={0.8}
        />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.34, 0.34, 0.09, 48]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <group ref={needle}>
        <mesh position={[0.42, 0, 0.08]}>
          <boxGeometry args={[0.86, 0.03, 0.02]} />
          <meshStandardMaterial color={PALETTE.limeGlow} emissive={PALETTE.lime} emissiveIntensity={1.4} />
        </mesh>
      </group>
    </group>
  )
}

/** NFT — faceted asset with orbiting shards. */
function SculptureComposition() {
  const shards = useRef(null)
  useFrame((_, delta) => {
    if (shards.current) shards.current.rotation.y += delta * 0.4
  })
  return (
    <group>
      <mesh castShadow>
        <icosahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial {...metal} flatShading roughness={0.22} />
      </mesh>
      <mesh scale={1.06}>
        <icosahedronGeometry args={[0.92, 0]} />
        <meshBasicMaterial color={PALETTE.lime} wireframe transparent opacity={0.28} />
      </mesh>
      <group ref={shards}>
        {[0, 1, 2, 3, 4].map((index) => {
          const angle = (index / 5) * Math.PI * 2
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 1.55, Math.sin(angle * 1.3) * 0.42, Math.sin(angle) * 1.55]}
              rotation={[angle, angle * 1.6, angle * 0.4]}
            >
              <tetrahedronGeometry args={[0.13, 0]} />
              <meshStandardMaterial color={PALETTE.lime} metalness={0.7} roughness={0.3} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

/** Web3 application — architectural columns. */
function ArchComposition() {
  const columns = [0, 1, 2, 3]
  return (
    <group>
      {columns.map((index) => {
        const height = 1.3 + index * 0.18
        const x = (index - 1.5) * 0.62
        return (
          <mesh key={index} position={[x, height / 2 - 0.9, index % 2 === 0 ? 0.24 : -0.18]} castShadow>
            <boxGeometry args={[0.16, height, 0.16]} />
            <meshStandardMaterial {...metal} roughness={index % 2 ? 0.34 : 0.2} />
          </mesh>
        )
      })}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[2.55, 0.1, 0.74]} />
        <meshStandardMaterial color={PALETTE.titaniumLight} metalness={1} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.68, 0.02]}>
        <boxGeometry args={[2.15, 0.004, 0.06]} />
        <meshBasicMaterial color={PALETTE.lime} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 1.3]} />
        <meshStandardMaterial color="#101a24" metalness={0.6} roughness={0.7} />
      </mesh>
    </group>
  )
}

/** Blockchain tools — explorer node graph. */
function NodesComposition() {
  const nodes = useMemo(
    () => [
      [0, 0.2, 0],
      [-0.9, 0.62, 0.3],
      [0.92, 0.5, -0.2],
      [-0.55, -0.72, 0.42],
      [0.62, -0.66, -0.34],
      [0.1, 1.12, -0.5],
    ],
    [],
  )
  const pairs = useMemo(() => {
    const links = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 4]]
    return links.map(([a, b]) => [nodes[a], nodes[b]])
  }, [nodes])

  return (
    <group>
      <SegmentLines pairs={pairs} color={PALETTE.lime} opacity={0.35} />
      {nodes.map((position, index) => (
        <mesh key={index} position={position}>
          <octahedronGeometry args={[index === 0 ? 0.26 : 0.14, 0]} />
          <meshStandardMaterial
            color={index === 0 ? PALETTE.lime : PALETTE.titaniumLight}
            emissive={index === 0 ? PALETTE.lime : '#000000'}
            emissiveIntensity={index === 0 ? 1.2 : 0}
            metalness={0.9}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}

const COMPOSITIONS = {
  grid: GridComposition,
  contract: ContractComposition,
  precision: PrecisionComposition,
  sculpture: SculptureComposition,
  arch: ArchComposition,
  nodes: NodesComposition,
}

/**
 * Compact project-specific sculpture for case-study heroes. Geometry family is
 * chosen from the project's own accent, so no two case studies share a scene.
 */
export default function ProjectCrystal({ accent = 'grid', category = 'Other' }) {
  const group = useRef(null)
  const pointer = usePointer()
  const scroll = useScrollProgress()
  const key = CATEGORY_ACCENT[category] || accent || 'grid'
  const Composition = COMPOSITIONS[key] || GridComposition

  useFrame((state, delta) => {
    const damp = Math.min(1, delta * 1.3)
    if (!group.current) return
    group.current.rotation.y += delta * (0.14 + scroll.current * 0.3)
    group.current.rotation.x += (pointer.current.y * 0.16 - group.current.rotation.x) * damp
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.04
  })

  return (
    <>
      <fog attach="fog" args={[PALETTE.graphite, 6, 13]} />
      <StudioEnvironment intensity={0.95} lime={1.3} />
      <ambientLight intensity={0.44} color="#dceff9" />
      <directionalLight position={[3, 4, 4]} intensity={2.1} color="#ffffff" castShadow />
      <pointLight position={[-2.6, -1.2, 2.2]} intensity={18} distance={9} color={PALETTE.lime} />
      <pointLight position={[2.4, 2, -2]} intensity={7} distance={8} color={PALETTE.limeGlow} />

      <Float speed={1.1} floatIntensity={0.32} rotationIntensity={0.08}>
        <group ref={group} scale={1.05}>
          <Composition />
        </group>
      </Float>

      <Particles count={130} radius={5.4} opacity={0.32} />
    </>
  )
}
