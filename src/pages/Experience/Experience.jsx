import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, GraduationCap } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { drawTimeline, initPageAnimations } from '../../animations/scrollAnimations'

export default function Experience() {
  const root = useRef(null)
  const timelineRef = useRef(null)
  const { experience } = usePortfolio()

  useEffect(() => {
    const cleanup = initPageAnimations(root.current)
    const timelineCleanup = drawTimeline(timelineRef.current)
    return () => {
      cleanup()
      timelineCleanup()
    }
  }, [])

  return (
    <div ref={root}>
      <Seo
        title="Experience"
        description="An honest, editable learning and engineering timeline for Muhammad Ibsam."
        path="/experience"
      />

      <PageHead
        eyebrow="TIMELINE / 03"
        title="A record of practice, not a list of titles."
        lede="Self-directed milestones and independent project work. Nothing here is presented as employment unless an organisation and period are explicitly recorded."
        meta={`${experience.length} ENTRIES`}
        crumbs={[{ label: 'Experience' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          {experience.length === 0 ? (
            <div className="empty-state">
              <h2>No timeline entries yet</h2>
              <p className="muted" style={{ maxWidth: '46ch' }}>
                Real milestones can be added from the portfolio editor. This portfolio never invents
                professional experience to fill a timeline.
              </p>
              <MagneticButton to="/resume" variant="ghost">
                View resume
              </MagneticButton>
            </div>
          ) : (
            <div className="timeline" ref={timelineRef}>
              {experience.map((entry) => (
                <article className="timeline__item" key={entry.id}>
                  <div className="timeline__period">
                    {entry.period || 'Present'}
                    {entry.current && (
                      <span
                        className="chip chip--accent"
                        style={{ marginTop: 10, display: 'inline-flex' }}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <div className="timeline__body">
                    <h2 className="timeline__role">{entry.position}</h2>
                    <span className="timeline__org">{entry.organization}</span>
                    <p className="lede" style={{ fontSize: '0.94rem', marginTop: 6 }}>
                      {entry.description}
                    </p>
                    {entry.highlights?.length > 0 && (
                      <ul className="feature-list" style={{ marginTop: 8 }}>
                        {entry.highlights.map((highlight, index) => (
                          <li className="feature-list__item" key={`${highlight}-${index}`}>
                            <span className="feature-list__num">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span style={{ fontSize: '0.9rem', color: 'rgba(240,244,248,0.72)' }}>
                              {highlight}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="timeline__highlights">
                      {(entry.technologies || []).map((tech) => (
                        <span className="chip" key={tech}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="split" style={{ alignItems: 'stretch' }}>
            <Link
              to="/education"
              className="panel"
              style={{ padding: 26, display: 'grid', gap: 12, alignContent: 'start' }}
            >
              <GraduationCap size={18} color="var(--arctic)" aria-hidden="true" />
              <h2 style={{ fontSize: '1.3rem' }}>Education</h2>
              <p className="muted" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
                Academic entries appear only when supplied. Open the education page to see the current
                record.
              </p>
              <span className="link-arrow">
                View education
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/certifications"
              className="panel"
              style={{ padding: 26, display: 'grid', gap: 12, alignContent: 'start' }}
            >
              <BadgeCheck size={18} color="var(--arctic)" aria-hidden="true" />
              <h2 style={{ fontSize: '1.3rem' }}>Certifications</h2>
              <p className="muted" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
                A certificate gallery that stays empty until real credentials are provided — no
                invented issuers or dates.
              </p>
              <span className="link-arrow">
                View certifications
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
