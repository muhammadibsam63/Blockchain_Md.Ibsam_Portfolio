import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { SKILL_CATEGORIES } from '../../data/skills'
import { initPageAnimations } from '../../animations/scrollAnimations'
import { initCinematic } from '../../animations/cinematic'

const SkillsStage = lazy(() => import('../../three/SkillsStage'))

export default function Skills() {
  const root = useRef(null)
  const { skills } = usePortfolio()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    const cleanup = initPageAnimations(root.current)
    const cinemaCleanup = initCinematic(root.current)
    return () => {
      cleanup()
      cinemaCleanup()
    }
  }, [])

  const categories = useMemo(() => {
    const present = new Set(skills.map((skill) => skill.category))
    return ['All', ...SKILL_CATEGORIES.filter((item) => present.has(item))]
  }, [skills])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return skills.filter((skill) => {
      if (category !== 'All' && skill.category !== category) return false
      if (!needle) return true
      return `${skill.name} ${skill.category} ${skill.note || ''}`.toLowerCase().includes(needle)
    })
  }, [skills, category, query])

  const grouped = useMemo(() => {
    const map = new Map()
    filtered.forEach((skill) => {
      if (!map.has(skill.category)) map.set(skill.category, [])
      map.get(skill.category).push(skill)
    })
    return Array.from(map.entries())
  }, [filtered])

  return (
    <div ref={root}>
      <Seo
        title="Skills"
        description="Blockchain, Web3, frontend, backend concepts and tooling used by Muhammad Ibsam. No invented proficiency percentages."
        path="/skills"
      />

      <PageHead
        eyebrow="CAPABILITY / 02"
        title="The tools behind the work."
        lede="A working inventory of the languages, standards and platforms used here. Skill is demonstrated by the archived projects and the lab, not by a percentage bar."
        meta={`${skills.length} DOCUMENTED TOOLS / ${SKILL_CATEGORIES.length} DOMAINS`}
        crumbs={[{ label: 'Skills' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          <div className="skills-stage" data-cine-stage>
            <div className="skills-stage__grid" aria-hidden="true" />
            <Suspense fallback={null}>
              <SkillsStage />
            </Suspense>
            <div className="skills-stage__legend">
              <span className="label">CAPABILITY GRAPH / 3D</span>
              <span className="mono">{skills.length} NODES · {SKILL_CATEGORIES.length} DOMAINS</span>
            </div>
          </div>

          <div className="skills-layout">
            <aside className="skills-aside">
              <div className="search-field">
                <Search size={14} aria-hidden="true" />
                <label className="sr-only" htmlFor="skill-search">
                  Search skills
                </label>
                <input
                  id="skill-search"
                  type="search"
                  value={query}
                  placeholder="Search skills"
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    className="search-field__clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear skill search"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="filter-group" role="group" aria-label="Skill categories">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="filter-pill"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="panel" style={{ padding: 18, display: 'grid', gap: 10 }}>
                <span className="label">NOTE</span>
                <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.7 }}>
                  Percentages are deliberately omitted. A tool appears here because it is part of the
                  working stack, not because a score was assigned to it.
                </p>
              </div>

              <MagneticButton to="/lab" variant="ghost" size="sm">
                Try the lab
              </MagneticButton>
            </aside>

            <div>
              <div className="result-bar" style={{ paddingTop: 0 }}>
                <span>
                  {filtered.length} tools
                  {category !== 'All' ? ` in ${category}` : ''}
                </span>
                {(query || category !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setCategory('All')
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>

              {grouped.length === 0 && (
                <div className="empty-state">
                  <h3>No skills match that search.</h3>
                  <p className="muted">Try another term or reset the category filter.</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setQuery('')
                      setCategory('All')
                    }}
                  >
                    Reset filters
                  </button>
                </div>
              )}

              <div className="skill-groups">
                {grouped.map(([groupName, items], groupIndex) => (
                  <section key={groupName} aria-labelledby={`skill-group-${groupIndex}`}>
                    <div className="skill-group__head">
                      <h2 className="skill-group__title" id={`skill-group-${groupIndex}`}>
                        {groupName}
                      </h2>
                      <span className="mono">{String(items.length).padStart(2, '0')} TOOLS</span>
                    </div>
                    {items.map((skill) => (
                      <div className="skill-row" key={skill.id} data-reveal-group={`skills-${groupIndex}`}>
                        <span className="skill-row__name">{skill.name}</span>
                        <span className="skill-row__note">{skill.note || groupName}</span>
                      </div>
                    ))}
                  </section>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="panel" style={{ padding: 'clamp(24px, 4vw, 44px)', display: 'grid', gap: 18 }}>
            <span className="eyebrow">PROOF OF WORK</span>
            <h2 className="display display--sm">Read the code paths, not the percentages.</h2>
            <p className="lede" style={{ maxWidth: '56ch' }}>
              The archive links to published builds and the lab demonstrates blockchain mechanics
              interactively. That is the evidence this site offers.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <MagneticButton to="/projects">View projects</MagneticButton>
              <MagneticButton to="/lab" variant="ghost">
                Open the lab
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
