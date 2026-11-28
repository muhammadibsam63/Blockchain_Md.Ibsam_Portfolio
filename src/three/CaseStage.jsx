import SceneCanvas from './SceneCanvas'
import ProjectCrystal from './ProjectCrystal'
import StageFallback from '../components/common/StageFallback'
import { usePrefersReducedMotion } from '../hooks/useAsset'

export default function CaseStage({ accent, category, className = '' }) {
  const reduced = usePrefersReducedMotion()
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0.2, 4.8], fov: 38 }}
      dpr={[1, 1.6]}
      still={reduced}
      fallback={<StageFallback compact label={category} />}
      label={`${category} sculpture`}
    >
      <ProjectCrystal accent={accent} category={category} />
    </SceneCanvas>
  )
}
