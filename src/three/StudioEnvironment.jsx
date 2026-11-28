import { Environment, Lightformer } from '@react-three/drei'
import { PALETTE } from './atoms'

/**
 * A studio built from area lights instead of an HDR file: no network request,
 * soft rectangular reflections on brushed titanium with one lime rim source.
 */
export default function StudioEnvironment({ intensity = 1, lime = 1 }) {
  return (
    <Environment resolution={192} frames={1}>
      <color attach="background" args={[PALETTE.graphite]} />
      <Lightformer
        form="rect"
        intensity={2.4 * intensity}
        color="#e9f6ff"
        position={[0, 4.5, -5]}
        scale={[12, 5, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.5 * lime}
        color={PALETTE.lime}
        position={[-6, 1.5, 1]}
        scale={[1, 6, 8]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.85 * intensity}
        color="#7f93a6"
        position={[6, -2, 2]}
        scale={[1, 5, 8]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="circle"
        intensity={1.1 * lime}
        color={PALETTE.limeGlow}
        position={[2, -3.5, -3]}
        scale={[4, 4, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  )
}
