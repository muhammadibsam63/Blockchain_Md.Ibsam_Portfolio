import SceneCanvas from './SceneCanvas'
import HeroScene from './HeroScene'
import StageFallback from '../components/common/StageFallback'
import { usePrefersReducedMotion } from '../hooks/useAsset'

/** Lazily loaded so the Three.js bundle never blocks first paint. */
export default function HeroStage({ mobile = false, className = 'hero__canvas' }) {
  const reduced = usePrefersReducedMotion()
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0.15, 6.4], fov: 38, near: 0.1, far: 40 }}
      dpr={mobile ? [1, 1.3] : [1, 1.8]}
      still={reduced}
      fallback={<StageFallback />}
      label="IBSAM Titanium Core sculpture"
    >
      <HeroScene mobile={mobile} />
    </SceneCanvas>
  )
}
