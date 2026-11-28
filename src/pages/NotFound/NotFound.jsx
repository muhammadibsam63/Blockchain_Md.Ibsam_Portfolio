import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Seo from '../../components/common/Seo'
import MagneticButton from '../../components/buttons/MagneticButton'

export default function NotFound() {
  return (
    <div>
      <Seo title="Not found" description="That route does not exist in the IBSAM® archive." noindex />
      <section
        style={{
          minHeight: '80svh',
          display: 'grid',
          placeItems: 'center',
          padding: '140px 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          className="grid-lines"
          style={{ position: 'absolute', inset: 0, opacity: 0.5 }}
          aria-hidden="true"
        />
        <div className="shell" style={{ position: 'relative', display: 'grid', gap: 22, justifyItems: 'start' }}>
          <span className="eyebrow">ERROR / 404</span>
          <h1 className="display display--xl" style={{ margin: 0 }}>
            404
          </h1>
          <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 2.2rem)', maxWidth: '20ch' }}>
            This coordinate is not in the archive.
          </h2>
          <p className="lede" style={{ maxWidth: '48ch' }}>
            The route may have moved, or the project slug no longer exists. The archive and the lab are
            both still online.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <MagneticButton to="/">Return home</MagneticButton>
            <MagneticButton to="/projects" variant="ghost">
              Browse projects
            </MagneticButton>
          </div>
          <Link to="/contact" className="link-arrow" style={{ marginTop: 8 }}>
            <ArrowUpRight size={12} aria-hidden="true" />
            Or contact me directly
          </Link>
        </div>
      </section>
    </div>
  )
}
