import SceneCanvas from './SceneCanvas'
import SkillsScene from './SkillsScene'
import StageFallback from '../components/common/StageFallback'
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useAsset'

/** Lazy technical visualisation used on the Skills page. */
export default function SkillsStage({ className = 'skills-stage__canvas' }) {
  const reduced = usePrefersReducedMotion()
  const mobile = useMediaQuery('(max-width: 768px)')

  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0.1, 7.2], fov: 40, near: 0.1, far: 40 }}
      dpr={mobile ? [1, 1.25] : [1, 1.7]}
      still={reduced}
      fallback={<StageFallback compact label="Capability graph" />}
      label="Interactive skill network visualisation"
    >
      <SkillsScene mobile={mobile} />
    </SceneCanvas>
  )
}
