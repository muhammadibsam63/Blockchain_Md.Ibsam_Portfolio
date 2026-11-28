import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import Seo from '../../components/common/Seo'
import ProjectCard from '../../components/cards/ProjectCard'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../../data/projects'
import { revealCards } from '../../animations/cardAnimations'
import { initPageAnimations } from '../../animations/scrollAnimations'
import { initCinematic } from '../../animations/cinematic'
import { refreshScroll } from '../../animations/gsapSetup'

const CaseStage = lazy(() => import('../../three/CaseStage'))

const SORTS = [
  { value: 'featured', label: 'Featured first' },
  { value: 'alphabetical', label: 'Alphabetical' },
  { value: 'newest', label: 'Newest first' },
]

const LAYOUT_PATTERN = ['feature', 'wide', 'narrow', 'half', 'half', 'third', 'third', 'third']

function layoutClass(index) {
  const variant = LAYOUT_PATTERN[index % LAYOUT_PATTERN.length]
  const map = {
    feature: 'gallery__item--feature',
    wide: 'gallery__item--wide',
    narrow: 'gallery__item--narrow',
    half: 'gallery__item--half',
    third: 'gallery__item--third',
  }
  return { variant, className: `gallery__item ${map[variant]}` }
}

export default function Projects() {
  const root = useRef(null)
  const gridRef = useRef(null)
  const { projects } = usePortfolio()

  const [category, setCategory] = useState('All Projects')
  const [status, setStatus] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')

  const hasVerifiedDates = useMemo(() => projects.some((project) => project.date), [projects])

  useEffect(() => {
    const cleanup = initPageAnimations(root.current)
    const cinemaCleanup = initCinematic(root.current)
    return () => {
      cleanup()
      cinemaCleanup()
    }
  }, [])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    let list = projects.filter((project) => {
      if (category !== 'All Projects' && project.category !== category) return false
      if (status !== 'All' && project.status !== status) return false
      if (!needle) return true
      const haystack = [
        project.title,
        project.summary,
        project.overview,
        project.category,
        ...(project.technologies || []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })

    list = [...list]
    if (sort === 'alphabetical') {
      list.sort((a, b) => a.title.localeCompare(b.title))
    } else if (sort === 'newest' && hasVerifiedDates) {
      list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    } else {
      list.sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1
        return (a.order ?? 99) - (b.order ?? 99)
      })
    }
    return list
  }, [projects, category, status, query, sort, hasVerifiedDates])

  useEffect(() => {
    const cleanup = revealCards(gridRef.current)
    refreshScroll()
    return cleanup
  }, [filtered])

  const activeFilters = category !== 'All Projects' || status !== 'All' || Boolean(query)
  const reset = () => {
    setCategory('All Projects')
    setStatus('All')
    setQuery('')
    setSort('featured')
  }

  return (
    <div ref={root}>
      <Seo
        title="Projects"
        description="Selected Web3 engineering references: DeFi, NFT marketplaces, wallets, smart contracts, blockchain tools and Web3 applications."
        path="/projects"
      />

      <section className="projects-intro" aria-labelledby="projects-title">
        <div className="projects-intro__bg" aria-hidden="true">
          <Suspense fallback={null}>
            <CaseStage accent="nodes" category="Blockchain Tools" className="h-full w-full" />
          </Suspense>
        </div>
        <div className="shell">
          <span className="eyebrow">SELECTED DIGITAL WORK</span>
          <div className="projects-intro__inner" style={{ marginTop: 26 }}>
            <h1 className="projects-intro__title" id="projects-title" data-cine-heading>
              Engineering ideas into digital experiences.
            </h1>
            <div className="projects-intro__meta">
              <p className="lede">
                Explore blockchain applications, smart contract experiments, decentralized
                interfaces, and Web3 product experiences. Every thumbnail is a screenshot of the
                project&apos;s own published site.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="chip chip--accent">{projects.length} references</span>
                <span className="chip">Updated by admin</span>
              </div>
              <span className="mono">ARCHIVE / 001 — {String(projects.length).padStart(3, '0')}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="filter-bar">
        <div className="shell">
          <div className="filter-bar__row">
            <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <SlidersHorizontal size={12} aria-hidden="true" /> Filter
            </span>
            <div className="filter-group" role="group" aria-label="Filter by category">
              {['All Projects', ...PROJECT_CATEGORIES].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="filter-pill"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                  <span className="filter-pill__count">
                    {item === 'All Projects'
                      ? projects.length
                      : projects.filter((project) => project.category === item).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-bar__row">
            <div className="filter-group" role="group" aria-label="Filter by status">
              {['All', ...PROJECT_STATUSES].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="filter-pill"
                  aria-pressed={status === item}
                  onClick={() => setStatus(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="search-field">
              <Search size={14} aria-hidden="true" />
              <label className="sr-only" htmlFor="project-search">
                Search projects
              </label>
              <input
                id="project-search"
                type="search"
                value={query}
                placeholder="Search name, stack, category"
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <label className="sr-only" htmlFor="project-sort">
              Sort projects
            </label>
            <select
              id="project-sort"
              className="select-field"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              {SORTS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.value === 'newest' && !hasVerifiedDates}
                >
                  {option.label}
                  {option.value === 'newest' && !hasVerifiedDates ? ' (no verified dates)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className="shell" aria-label="Project archive">
        <div className="result-bar">
          <span>
            Showing {filtered.length} of {projects.length} projects
            {query ? ` for “${query}”` : ''}
          </span>
          {activeFilters && (
            <button type="button" onClick={reset}>
              Reset filters
            </button>
          )}
        </div>

        <div className="gallery" ref={gridRef}>
          {filtered.length === 0 && (
            <div className="empty-state">
              <span className="eyebrow">NO MATCHES</span>
              <h3>Nothing in the archive matches those filters.</h3>
              <p className="lede" style={{ maxWidth: '40ch' }}>
                Try a broader category, clear the search, or reset everything to see all{' '}
                {projects.length} references.
              </p>
              <button type="button" className="btn" onClick={reset}>
                Reset filters
              </button>
            </div>
          )}

          {filtered.map((project, index) => {
            const layout = layoutClass(index)
            return (
              <div className={layout.className} key={project.id}>
                <ProjectCard
                  project={project}
                  variant={layout.variant === 'feature' ? 'feature' : layout.variant === 'third' ? 'compact' : 'standard'}
                  index={index}
                />
              </div>
            )
          })}
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="projects-cta">
        <div className="shell">
          <div
            className="panel"
            style={{
              padding: 'clamp(24px, 4vw, 44px)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 10 }}>
                REFERENCE STATUS
              </span>
              <h2 id="projects-cta" style={{ fontSize: 'clamp(1.3rem, 2.2vw, 1.8rem)' }}>
                Every project starts labelled as a reference.
              </h2>
              <p className="muted" style={{ fontSize: '0.88rem', maxWidth: '62ch', marginTop: 8 }}>
                Ownership, contracts, technologies and dates are only shown once verified and entered
                through the admin dashboard. Nothing is inferred.
              </p>
            </div>
            <MagneticButton to="/contact" variant="ghost">
              Discuss a build
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  )
}
