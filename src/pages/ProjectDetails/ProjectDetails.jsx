import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  ImageOff,
  Layers,
  ShieldCheck,
} from 'lucide-react'
import Seo from '../../components/common/Seo'
import ProjectShot from '../../components/common/ProjectShot'
import DepthFrame from '../../components/common/DepthFrame'
import Lightbox from '../../components/common/Lightbox'
import MagneticButton from '../../components/buttons/MagneticButton'
import ProjectCard from '../../components/cards/ProjectCard'
import NotFound from '../NotFound/NotFound'
import { usePortfolio } from '../../context/PortfolioContext'
import { initPageAnimations } from '../../animations/scrollAnimations'
import { initCinematic } from '../../animations/cinematic'
import { captureMeta } from '../../data/projectMedia'
import { refreshScroll } from '../../animations/gsapSetup'
import { toAssetRef } from '../../utils/format'
import { createAssetUrl } from '../../services/indexedDBService'

const CaseStage = lazy(() => import('../../three/CaseStage'))

function GalleryThumb({ item, index, onOpen }) {
  return (
    <button
      type="button"
      className="showcase-grid__item"
      onClick={() => onOpen(index)}
      aria-label={`Open visual ${index + 1}: ${item.label}`}
    >
      {item.src ? (
        <img src={item.src} alt={item.alt || item.label} loading="lazy" width="1280" height="800" />
      ) : (
        <span className="shot shot--missing">
          <strong>Screenshot unavailable</strong>
          <span>No verified capture exists for this view.</span>
        </span>
      )}
    </button>
  )
}

function resolveGalleryItems(project) {
  const gallery = (project.gallery || []).filter((entry) => entry && (entry.ref || entry.src))
  if (gallery.length) {
    return gallery.map((entry, index) => ({
      label: entry.label || `Visual ${index + 1}`,
      ref: entry.ref || entry.src,
      alt: entry.alt || `${project.title} visual`,
      illustration: false,
      accent: project.accent,
    }))
  }
  // No fabricated fills: either the project has real captures, or the page says so.
  return project.thumbnail
    ? [
        {
          label: 'Live site screenshot',
          src: project.thumbnail,
          alt: project.thumbnailAlt || `${project.title} live website`,
        },
      ]
    : []
}

/** Turns uploaded gallery references into object URLs, revoking them on change. */
function useGallery(project) {
  const safeProject = project || { gallery: [], accent: 'grid', title: '' }
  const [items, setItems] = useState(() => resolveGalleryItems(safeProject))

  useEffect(() => {
    const target = project || { gallery: [], accent: 'grid', title: '' }
    const raw = (target.gallery || []).filter((entry) => entry && (entry.ref || entry.src))
    if (!raw.length) {
      setItems(resolveGalleryItems(target))
      return undefined
    }
    let active = true
    const created = []
    Promise.all(
      raw.map(async (entry, index) => {
        const reference = entry.ref || entry.src
        const parsed = toAssetRef(reference)
        let src = null
        if (parsed?.source === 'indexeddb') {
          try {
            src = await createAssetUrl(parsed.id)
            if (src) created.push(src)
          } catch {
            src = null
          }
        } else {
          src = parsed?.path || reference
        }
        return {
          label: entry.label || `Visual ${index + 1}`,
          alt: entry.alt || `${target.title} visual`,
          accent: target.accent,
          illustration: false,
          src,
        }
      }),
    ).then((result) => {
      if (active) setItems(result.filter((item) => item.src))
    })
    return () => {
      active = false
      created.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [project?.id, project?.accent, JSON.stringify(project?.gallery || [])])

  return items
}

export default function ProjectDetails() {
  const { slug } = useParams()
  const root = useRef(null)
  const { getProject, projects } = usePortfolio()
  const project = getProject(slug)
  const [lightbox, setLightbox] = useState(null)
  const gallery = useGallery(project)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [slug])

  useEffect(() => {
    if (!project) return undefined
    const cleanup = initPageAnimations(root.current)
    const cinemaCleanup = initCinematic(root.current)
    const timer = window.setTimeout(() => refreshScroll(), 120)
    return () => {
      cleanup()
      cinemaCleanup()
      window.clearTimeout(timer)
    }
  }, [project])

  if (!project) return <NotFound />

  const ordered = [...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
  const currentIndex = ordered.findIndex((item) => item.id === project.id)
  const previous = currentIndex > 0 ? ordered[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null
  const related = ordered
    .filter((item) => item.id !== project.id && item.category === project.category)
    .slice(0, 3)
  const relatedFallback = ordered
    .filter((item) => item.id !== project.id && item.category !== project.category)
    .slice(0, 2)
  const relatedProjects = related.length ? related : relatedFallback
  const tech = project.technologies || []

  const metaRows = [
    { label: 'Category', value: project.category },
    { label: 'Status', value: project.status },
    { label: 'Added', value: project.date },
    { label: 'Live URL', value: project.liveUrl, href: project.liveUrl, external: true },
    { label: 'GitHub', value: project.githubUrl, href: project.githubUrl, external: true },
  ].filter((row) => row.value)

  return (
    <div ref={root}>
      <Seo
        title={project.title}
        description={project.summary}
        path={`/projects/${project.slug}`}
        type="article"
      />

      <article>
        <header className="case-hero">
          <div className="shell">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/projects">
                <ArrowLeft size={11} aria-hidden="true" style={{ display: 'inline', marginRight: 6 }} />
                Projects
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{project.title}</span>
            </nav>

            <div className="case-hero__grid">
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
                  <span className="chip chip--accent">{project.category}</span>
                  <span className="chip chip--status">
                    <span className="chip__dot" aria-hidden="true" />
                    {project.status}
                  </span>
                  <span className="chip">{project.ownership}</span>
                </div>
                <div className="case-hero__number-row">
                  <span className="case-hero__number" aria-hidden="true">
                    {String(currentIndex + 1).padStart(2, '0')}
                  </span>
                  <span className="mono">CASE STUDY / {String(currentIndex + 1).padStart(2, '0')} OF {String(ordered.length).padStart(2, '0')}</span>
                </div>
                <h1 className="case-hero__title" data-cine-heading>
                  {project.title}
                </h1>
                <p className="lede" style={{ marginTop: 22, maxWidth: '62ch' }}>
                  {project.summary}
                </p>
                {project.mediaNote ? (
                  <p className="mono case-hero__media-note">{project.mediaNote}</p>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 26 }}>
                  {project.liveUrl && (
                    <MagneticButton href={project.liveUrl}>Live demo</MagneticButton>
                  )}
                  {project.githubUrl && (
                    <MagneticButton href={project.githubUrl} variant="ghost" icon={false}>
                      <Github size={13} aria-hidden="true" style={{ marginRight: 6 }} />
                      GitHub
                    </MagneticButton>
                  )}
                  <MagneticButton to="/projects" variant="ghost">
                    Back to projects
                  </MagneticButton>
                </div>
              </div>

              <dl className="case-meta">
                {metaRows.map((row) => (
                  <div className="case-meta__row" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>
                      {row.href ? (
                        <a
                          href={row.href}
                          target={row.external ? '_blank' : undefined}
                          rel={row.external ? 'noreferrer noopener' : undefined}
                          className="link-arrow"
                          style={{ textTransform: 'none', letterSpacing: 0, fontSize: '0.82rem' }}
                        >
                          {row.label === 'Live URL' ? 'Open published build' : row.value}
                          <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
                <div className="case-meta__row">
                  <dt>Visuals</dt>
                  <dd>
                    {gallery.length
                      ? `${gallery.length} live-site screenshot${gallery.length > 1 ? 's' : ''} · ${captureMeta.viewport}`
                      : 'No screenshots captured'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="case-hero__frame case-hero__frame--depth">
              <DepthFrame intensity={4} className="case-hero__depth">
                <div className="case-hero__visual">
                  <ProjectShot
                    project={project}
                    priority
                    sizes="(max-width: 1000px) 100vw, 90vw"
                  />
                </div>
              </DepthFrame>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '14px 18px',
                  borderTop: '1px solid var(--line)',
                }}
              >
                <span className="mono">LIVE WEBSITE SCREENSHOT / {captureMeta.viewport}</span>
                <span className="mono">CAPTURED {captureMeta.date.toUpperCase()} · NOT A MOCKUP</span>
              </div>
            </div>
          </div>
        </header>

        <div className="shell">
          <section className="case-section" aria-labelledby="overview-heading">
            <div className="case-section__head">
              <span className="case-section__index">01</span>
              <h2 className="case-section__title" id="overview-heading">
                Project overview
              </h2>
            </div>
            <div className="case-layout">
              <div className="prose">
                <p>{project.overview}</p>
                {project.status === 'Reference' && (
                  <p>
                    <strong>Reference status.</strong> This entry documents a published build at the
                    link above. It is not presented as commissioned or owned work; ownership, dates and
                    implementation detail are added only after verification.
                  </p>
                )}
              </div>
              <div className="panel" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={16} color="var(--arctic)" aria-hidden="true" />
                  <span className="label" style={{ color: 'var(--ice)' }}>
                    VERIFICATION NOTE
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', lineHeight: 1.7 }} className="muted">
                  Only supplied facts appear on this page. Empty sections are hidden rather than
                  filled with invented architecture, metrics or client claims.
                </p>
                <span className="hairline" aria-hidden="true" />
                <span className="mono">
                  {tech.length ? `${tech.length} verified technologies` : 'Technologies unverified'}
                </span>
              </div>
            </div>
          </section>

          <section className="case-section" aria-labelledby="info-heading">
            <div className="case-section__head">
              <span className="case-section__index">02</span>
              <h2 className="case-section__title" id="info-heading">
                Project information
              </h2>
            </div>
            <div className="tech-grid">
              {metaRows.map((row) => (
                <div className="tech-cell" key={row.label}>
                  <span>{row.label}</span>
                  <strong>
                    {row.href ? (
                      <a href={row.href} target="_blank" rel="noreferrer noopener" className="link-arrow" style={{ textTransform: 'none', letterSpacing: 0, fontSize: '0.9rem' }}>
                        {row.label === 'Live URL' ? 'Published build' : row.value}
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : (
                      row.value
                    )}
                  </strong>
                </div>
              ))}
              {metaRows.length < 3 && (
                <div className="tech-cell">
                  <span>Detail</span>
                  <strong>Awaiting verification</strong>
                </div>
              )}
            </div>
          </section>

          <section className="case-section" aria-labelledby="visuals-heading">
            <div className="case-section__head">
              <span className="case-section__index">03</span>
              <h2 className="case-section__title" id="visuals-heading">
                Visual showcase
              </h2>
            </div>
            <div className="case-layout">
              <div>
                {gallery.length ? (
                  <div className="showcase-grid">
                    {gallery.map((item, index) => (
                      <GalleryThumb
                        key={`${item.label}-${index}`}
                        item={item}
                        index={index}
                        onOpen={setLightbox}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '40px 24px' }}>
                    <ImageOff size={20} color="var(--steel)" aria-hidden="true" />
                    <h3 style={{ fontSize: '1.1rem' }}>No screenshots captured yet</h3>
                    <p className="muted" style={{ fontSize: '0.86rem', maxWidth: '46ch' }}>
                      This project has no verified screenshot. Nothing has been substituted.
                    </p>
                  </div>
                )}
                <p className="mono" style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ImageOff size={12} aria-hidden="true" />
                  {gallery.length
                    ? `Live-site captures at ${captureMeta.viewport} — click any frame for full screen.`
                    : 'No verified screenshot exists for this reference.'}
                </p>
              </div>
              <div
                className="panel"
                style={{ position: 'relative', minHeight: 280, overflow: 'hidden' }}
                aria-hidden="true"
              >
                <Suspense fallback={null}>
                  <CaseStage
                    accent={project.accent || 'grid'}
                    category={project.category}
                    className="h-full w-full"
                  />
                </Suspense>
                <span className="label" style={{ position: 'absolute', left: 16, bottom: 14 }}>
                  ENVIRONMENT / {project.category.toUpperCase()}
                </span>
              </div>
            </div>
          </section>

          {project.features?.length > 0 && (
            <section className="case-section" aria-labelledby="features-heading">
              <div className="case-section__head">
                <span className="case-section__index">04</span>
                <h2 className="case-section__title" id="features-heading">
                  Features
                </h2>
              </div>
              <div className="feature-list">
                {project.features.map((feature, index) => (
                  <div className="feature-list__item" key={`${feature}-${index}`}>
                    <span className="feature-list__num">{String(index + 1).padStart(2, '0')}</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="case-section" aria-labelledby="stack-heading">
            <div className="case-section__head">
              <span className="case-section__index">05</span>
              <h2 className="case-section__title" id="stack-heading">
                Technology stack
              </h2>
            </div>
            {tech.length ? (
              <div className="tech-grid">
                {tech.map((item) => (
                  <div className="tech-cell" key={item}>
                    <span>Technology</span>
                    <strong>{item}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '40px 24px' }}>
                <Layers size={20} color="var(--steel)" aria-hidden="true" />
                <h3 style={{ fontSize: '1.1rem' }}>Stack not verified for this reference</h3>
                <p className="muted" style={{ fontSize: '0.86rem', maxWidth: '52ch' }}>
                  Technologies are listed only when verified. The owner can add them from{' '}
                  <span className="mono">Admin → Projects</span>.
                </p>
              </div>
            )}
          </section>

          {project.architecture && (
            <section className="case-section" aria-labelledby="architecture-heading">
              <div className="case-section__head">
                <span className="case-section__index">06</span>
                <h2 className="case-section__title" id="architecture-heading">
                  Workflow &amp; architecture
                </h2>
              </div>
              <div className="prose">
                <p>{project.architecture}</p>
              </div>
            </section>
          )}

          <section className="case-section" aria-labelledby="reflection-heading">
            <div className="case-section__head">
              <span className="case-section__index">07</span>
              <h2 className="case-section__title" id="reflection-heading">
                Project reflection
              </h2>
            </div>
            {project.reflection ? (
              <div className="prose">
                <p>{project.reflection}</p>
              </div>
            ) : (
              <div className="panel" style={{ padding: 22, maxWidth: '70ch' }}>
                <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.75 }}>
                  No personal reflection has been recorded for this reference yet. Real notes on
                  challenges and improvements can be written from the admin dashboard — this space is
                  intentionally left unfilled rather than invented.
                </p>
              </div>
            )}
          </section>

          {relatedProjects.length > 0 && (
            <section className="case-section" aria-labelledby="related-heading">
              <div className="case-section__head">
                <span className="case-section__index">08</span>
                <h2 className="case-section__title" id="related-heading">
                  Related projects
                </h2>
              </div>
              <div className="gallery" style={{ paddingBottom: 0 }}>
                {relatedProjects.map((item, index) => (
                  <div className="gallery__item gallery__item--half" key={item.id}>
                    <ProjectCard project={item} index={index} variant="compact" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <nav className="prev-next" aria-label="Project navigation">
            {previous ? (
              <Link to={`/projects/${previous.slug}`}>
                <span className="mono" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                  <ArrowLeft size={12} aria-hidden="true" /> Previous
                </span>
                <span style={{ fontSize: 'clamp(1.05rem, 1.8vw, 1.45rem)', letterSpacing: '-0.02em' }}>
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span style={{ padding: '30px 40px', opacity: 0.4 }} />
            )}
            {next ? (
              <Link to={`/projects/${next.slug}`}>
                <span className="mono" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                  Next <ArrowRight size={12} aria-hidden="true" />
                </span>
                <span style={{ fontSize: 'clamp(1.05rem, 1.8vw, 1.45rem)', letterSpacing: '-0.02em' }}>
                  {next.title}
                </span>
              </Link>
            ) : (
              <span style={{ padding: '30px 40px', opacity: 0.4 }} />
            )}
          </nav>

          <section className="section" aria-labelledby="case-cta">
            <div className="panel corner-ticks" style={{ padding: 'clamp(26px, 5vw, 56px)', display: 'grid', gap: 20 }}>
              <span className="eyebrow">NEXT</span>
              <h2 className="display display--sm" id="case-cta">
                Have an idea worth building?
              </h2>
              <p className="lede" style={{ maxWidth: '52ch' }}>
                Bring the contract problem or the interface problem — the work starts with a clear
                scope, not a sales pitch.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <MagneticButton to="/contact">Contact me</MagneticButton>
                <MagneticButton to="/projects" variant="ghost">
                  Explore more projects
                </MagneticButton>
              </div>
            </div>
          </section>
        </div>
      </article>

      {lightbox !== null && (
        <Lightbox
          items={gallery}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndexChange={(nextIndex) => setLightbox(nextIndex)}
        />
      )}
    </div>
  )
}
