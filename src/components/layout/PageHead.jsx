import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function PageHead({ eyebrow, title, lede, meta, crumbs = [], children, id = 'page-title' }) {
  return (
    <header className="page-head">
      <div className="grid-lines" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} aria-hidden="true" />
      <div className="shell" style={{ position: 'relative' }}>
        {crumbs.length > 0 && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {crumbs.map((crumb) => (
              <span key={crumb.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ChevronRight size={10} aria-hidden="true" />
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <span className="eyebrow">{eyebrow}</span>
        <div className="page-head__grid">
          <h1 className="page-head__title" id={id}>
            {title}
          </h1>
          <div style={{ display: 'grid', gap: 18, justifyItems: 'start' }}>
            {lede && <p className="lede">{lede}</p>}
            {meta && <span className="mono">{meta}</span>}
            {children}
          </div>
        </div>
      </div>
    </header>
  )
}
