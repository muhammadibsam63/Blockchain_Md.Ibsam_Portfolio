import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import StudioEnvironment from './StudioEnvironment'
import TitaniumCore from './TitaniumCore'
import { PALETTE, Particles, SegmentLines, usePointer, useScrollProgress } from './atoms'

/** Thin architectural frame suspended in the scene's depth. */
function FrameLines() {
  const pairs = useMemo(() => {
    const width = 4.6
    const height = 3.4
    const z = -2.6
    return [
      [[-width, height, z], [width, height, z]],
      [[width, height, z], [width, -height, z]],
      [[width, -height, z], [-width, -height, z]],
      [[-width, -height, z], [-width, height, z]],
      [[-width * 0.55, height, -4.4], [-width * 0.55, -height, -4.4]],
      [[width * 0.7, height, -3.8], [width * 0.7, -height, -3.8]],
      [[-width, 0.4, z], [-width * 1.9, 0.4, z]],
      [[width, -0.9, z], [width * 1.9, -0.9, z]],
    ]
  }, [])

  return <SegmentLines pairs={pairs} color={PALETTE.titanium} opacity={0.18} />
}

/** Camera dolly driven by pointer and page scroll. */
function CameraRig() {
  const pointer = usePointer()
  const scroll = useScrollProgress()

  useFrame((state, delta) => {
    const damp = Math.min(1, delta * 1.1)
    const targetX = pointer.current.x * 0.42
    const targetY = -pointer.current.y * 0.3 + scroll.current * 0.6
    const targetZ = 6.6 + scroll.current * 1.8
    state.camera.position.x += (targetX - state.camera.position.x) * damp
    state.camera.position.y += (0.15 + targetY - state.camera.position.y) * damp
    state.camera.position.z += (targetZ - state.camera.position.z) * damp
    state.camera.lookAt(0, 0.05, 0)
  })

  return null
}

export default function HeroScene({ mobile = false }) {
  const rig = useRef(null)

  return (
    <>
      <fog attach="fog" args={[PALETTE.graphite, 8, 17]} />
      <StudioEnvironment intensity={mobile ? 0.8 : 1} lime={mobile ? 0.85 : 1.15} />
      <CameraRig />

      <ambientLight intensity={0.34} color="#cfe4f2" />
      <directionalLight
        position={[4.5, 6, 5]}
        intensity={2.2}
        color="#f2f9ff"
        castShadow={!mobile}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 1.5, 2]} intensity={0.5} color="#8fb6cc" />
      <pointLight position={[-3.4, -1.4, 2.2]} intensity={22} distance={11} color={PALETTE.lime} />
      <pointLight position={[2.6, 2.4, -2.4]} intensity={10} distance={9} color={PALETTE.limeGlow} />

      <group ref={rig} position={[0.1, 0, 0]}>
        <TitaniumCore quality={mobile ? 'low' : 'high'} />
      </group>

      <FrameLines />
      <Particles count={mobile ? 110 : 320} radius={7.4} opacity={0.42} color={PALETTE.lime} />
      <Particles count={mobile ? 40 : 90} radius={4.6} opacity={0.28} color={PALETTE.titaniumLight} speed={0.03} />
    </>
  )
}
