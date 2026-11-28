import SceneCanvas from './SceneCanvas'
import BlockchainLabScene from './BlockchainLabScene'
import StageFallback from '../components/common/StageFallback'
import { usePrefersReducedMotion } from '../hooks/useAsset'
import { useMediaQuery } from '../hooks/useAsset'

export default function LabStage({ className = '' }) {
  const reduced = usePrefersReducedMotion()
  const mobile = useMediaQuery('(max-width: 768px)')
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 0.6, 7.4], fov: 42 }}
      dpr={mobile ? [1, 1.3] : [1, 1.75]}
      still={reduced}
      fallback={<StageFallback compact label="Blockchain network" />}
      label="Blockchain network visualisation"
    >
      <BlockchainLabScene mobile={mobile} />
    </SceneCanvas>
  )
}
