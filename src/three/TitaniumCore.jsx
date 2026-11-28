import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { PALETTE, usePointer, useScrollProgress } from './atoms'

/**
 * Layer stack: the sculpture is assembled like a building — a plinth, rotated
 * floor plates, a machined core and a lime monolith. Each plate carries a thin
 * illuminated edge so the silhouette reads against the graphite field.
 */
const PLATES = [
  { size: [3.05, 0.14, 2.35], y: -1.62, rot: [0, 0.16, 0], tone: 0 },
  { size: [2.45, 0.42, 1.85], y: -1.12, rot: [0, -0.34, 0], tone: 1 },
  { size: [1.95, 0.26, 2.15], y: -0.62, rot: [0, 0.52, 0], tone: 0 },
  { size: [1.28, 0.78, 1.18], y: 0.02, rot: [0, -0.12, 0], tone: 1 },
  { size: [2.25, 0.12, 0.86], y: 0.7, rot: [0, 0.88, 0.05], tone: 0 },
  { size: [1.05, 0.62, 1.5], y: 1.28, rot: [0, -0.58, -0.05], tone: 1 },
  { size: [0.72, 0.2, 0.72], y: 1.78, rot: [0, 0.3, 0.12], tone: 0 },
]

const NODES = [
  [1.85, 0.62, 0.72],
  [-1.72, 0.24, 0.95],
  [0.42, -1.34, 0.66],
  [-0.86, 1.42, -0.38],
  [1.62, -0.82, -0.62],
]

/** Ten machined blocks orbiting on two inclined tracks — a ledger in motion. */
function OrbitBlocks({ lowPower }) {
  const inner = useRef(null)
  const outer = useRef(null)
  const count = lowPower ? 4 : 6

  useFrame((_, delta) => {
    if (inner.current) inner.current.rotation.y += delta * 0.32
    if (outer.current) outer.current.rotation.y -= delta * 0.19
  })

  const blocks = useMemo(() => Array.from({ length: count }), [count])

  return (
    <>
      <group ref={inner} rotation={[0.42, 0, 0.18]}>
        {blocks.map((_, index) => {
          const angle = (index / count) * Math.PI * 2
          return (
            <mesh
              key={`inner-${index}`}
              position={[Math.cos(angle) * 2.15, 0, Math.sin(angle) * 2.15]}
              rotation={[angle, angle * 1.4, 0]}
              castShadow
            >
              <boxGeometry args={[0.17, 0.17, 0.17]} />
              <meshStandardMaterial
                color={PALETTE.titaniumLight}
                metalness={1}
                roughness={0.22}
                envMapIntensity={1.4}
              />
            </mesh>
          )
        })}
      </group>
      <group ref={outer} rotation={[-0.55, 0, -0.36]}>
        {blocks.slice(0, Math.max(3, count - 2)).map((_, index, list) => {
          const angle = (index / list.length) * Math.PI * 2 + 0.6
          return (
            <mesh
              key={`outer-${index}`}
              position={[Math.cos(angle) * 2.75, 0, Math.sin(angle) * 2.75]}
              rotation={[angle * 0.6, angle, 0]}
            >
              <boxGeometry args={[0.11, 0.11, 0.11]} />
              <meshStandardMaterial
                color={PALETTE.lime}
                emissive={PALETTE.lime}
                emissiveIntensity={0.55}
                metalness={0.6}
                roughness={0.35}
              />
            </mesh>
          )
        })}
      </group>
    </>
  )
}

export default function TitaniumCore({ quality = 'high' }) {
  const root = useRef(null)
  const rings = useRef([])
  const monolith = useRef(null)
  const pointer = usePointer()
  const scroll = useScrollProgress()

  const lowPower = quality !== 'high'
  const nodeGeometry = useMemo(() => new THREE.SphereGeometry(0.045, 10, 10), [])

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    const damp = Math.min(1, delta * 1.4)
    if (root.current) {
      root.current.rotation.y += delta * (0.07 + scroll.current * 0.5)
      root.current.rotation.y += (pointer.current.x * 0.26 - root.current.rotation.y * 0.0) * 0
      root.current.rotation.x += (pointer.current.y * 0.14 - root.current.rotation.x) * damp
      root.current.position.x += (pointer.current.x * 0.12 - root.current.position.x) * damp
      root.current.position.y = Math.sin(time * 0.4) * 0.05
    }
    rings.current.forEach((ring, index) => {
      if (!ring) return
      ring.rotation.z += delta * (0.05 + index * 0.04)
      ring.rotation.x += delta * (index % 2 === 0 ? 0.03 : -0.024)
    })
    if (monolith.current) {
      monolith.current.material.emissiveIntensity = 0.85 + Math.sin(time * 1.6) * 0.25
    }
  })

  return (
    <group>
      <group ref={root} scale={lowPower ? 0.86 : 1} position={[0, 0.1, 0]}>
        {/* Plinth and floor plates */}
        {PLATES.map((plate, index) => (
          <group key={`plate-${index}`} position={[0, plate.y, 0]} rotation={plate.rot}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={plate.size} />
              <meshStandardMaterial
                color={plate.tone === 0 ? '#8a8a8a' : '#d6d6d6'}
                metalness={1}
                roughness={plate.tone === 0 ? 0.46 : 0.22}
                envMapIntensity={1.2}
              />
            </mesh>
            <mesh position={[0, plate.size[1] / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[plate.size[0] * 0.82, plate.size[2] * 0.82]} />
              <meshBasicMaterial color={PALETTE.lime} transparent opacity={0.05} />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(...plate.size)]} />
              <lineBasicMaterial color={PALETTE.lime} transparent opacity={0.12} />
            </lineSegments>
          </group>
        ))}

        {/* Machined core */}
        <mesh castShadow position={[0, 0.02, 0]}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshStandardMaterial
            color="#c8c8c8"
            metalness={1}
            roughness={0.24}
            envMapIntensity={1.5}
            flatShading
          />
        </mesh>
        <mesh scale={1.03} position={[0, 0.02, 0]}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshBasicMaterial color={PALETTE.lime} wireframe transparent opacity={0.2} />
        </mesh>

        {/* Lime monolith blade */}
        <mesh ref={monolith} position={[-1.32, 0.5, -0.62]} rotation={[0, 0.5, 0.06]} castShadow>
          <boxGeometry args={[0.09, 3.1, 0.42]} />
          <meshStandardMaterial
            color={PALETTE.lime}
            emissive={PALETTE.lime}
            emissiveIntensity={0.9}
            metalness={0.4}
            roughness={0.3}
          />
        </mesh>

        {/* Interlocking rings */}
        {[
          { radius: 2.15, rotation: [Math.PI / 2.1, 0.1, 0], tube: 0.008, lime: true, y: 0.05 },
          { radius: 1.62, rotation: [0.75, 0.5, 1.1], tube: 0.006, lime: false, y: 0.02 },
          { radius: 1.26, rotation: [1.35, -0.35, 0.4], tube: 0.005, lime: true, y: 0 },
        ].map((ring, index) => (
          <mesh
            key={ring.radius}
            ref={(element) => {
              rings.current[index] = element
            }}
            rotation={ring.rotation}
            position={[0, ring.y, 0]}
          >
            <torusGeometry args={[ring.radius, ring.tube, 8, lowPower ? 96 : 160]} />
            <meshStandardMaterial
              color={ring.lime ? PALETTE.lime : PALETTE.titanium}
              metalness={1}
              roughness={0.28}
              emissive={ring.lime ? PALETTE.limeDim : '#000000'}
              emissiveIntensity={ring.lime ? 0.9 : 0}
              envMapIntensity={1.5}
            />
          </mesh>
        ))}

        {/* Illuminated structural nodes */}
        {NODES.map((position, index) => (
          <group key={`node-${index}`} position={position}>
            <mesh geometry={nodeGeometry}>
              <meshStandardMaterial
                color={PALETTE.limeGlow}
                emissive={PALETTE.lime}
                emissiveIntensity={2.6}
                metalness={0.2}
                roughness={0.4}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.13, 10, 10]} />
              <meshBasicMaterial color={PALETTE.lime} transparent opacity={0.08} />
            </mesh>
          </group>
        ))}

        <OrbitBlocks lowPower={lowPower} />
      </group>

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.5}
        scale={9}
        blur={2.8}
        far={4}
        resolution={lowPower ? 128 : 256}
        color="#000000"
      />
    </group>
  )
}
