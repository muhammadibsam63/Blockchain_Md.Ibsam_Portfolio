import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import ProjectShot from '../common/ProjectShot'
import { attachCardDepth } from '../../animations/interactionAnimations'

const ACCENT_BY_CATEGORY = {
  DeFi: 'grid',
  NFT: 'sculpture',
  Wallets: 'precision',
  'Smart Contracts': 'contract',
  'Blockchain Tools': 'nodes',
  'Web3 Applications': 'arch',
  Other: 'grid',
}

export default function ProjectCard({ project, variant = 'standard', index = 0 }) {
  const ref = useRef(null)
  useEffect(() => attachCardDepth(ref.current, 2.2), [])

  const accent = project.accent || ACCENT_BY_CATEGORY[project.category] || 'grid'
  const variantClass =
    variant === 'feature'
      ? 'project-card--feature'
      : variant === 'compact'
        ? 'project-card--compact'
        : ''
  const number = String(index + 1).padStart(2, '0')

  return (
    <article
      className={`project-card project-card--${accent} ${variantClass}`}
      ref={ref}
      data-card
      data-cursor="view"
      data-project={project.slug}
    >
      <Link
        to={`/projects/${project.slug}`}
        className="project-card__media"
        aria-label={`View the ${project.title} case study`}
      >
        <div className="project-card__visual">
          <ProjectShot
            project={project}
            priority={index === 0}
            sizes={
              variant === 'feature'
                ? '(max-width: 860px) 100vw, 60vw'
                : '(max-width: 860px) 100vw, 40vw'
            }
          />
        </div>
        <span className="project-card__veil" aria-hidden="true" />
        <span className="project-card__number mono" aria-hidden="true">
          {number}
        </span>
        <div className="project-card__badges">
          <span className="chip chip--accent">{project.category}</span>
          <span className="chip chip--status">
            <span className="chip__dot" aria-hidden="true" />
            {project.status}
          </span>
        </div>
        <div className="project-card__hover" aria-hidden="true">
          <span>View project</span>
          <ArrowUpRight size={14} />
        </div>
      </Link>

      <div className="project-card__body">
        <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>
          <Link to={`/projects/${project.slug}`} className="project-card__title" style={{ display: 'block' }}>
            {project.title}
          </Link>
          <p className="project-card__summary">{project.summary}</p>
          <div className="project-card__tags">
            {project.technologies?.length ? (
              project.technologies.slice(0, 4).map((tech) => (
                <span className="chip" key={tech}>
                  {tech}
                </span>
              ))
            ) : (
              <span className="chip" title="Technologies are unverified for this reference">
                Details pending verification
              </span>
            )}
          </div>
        </div>

        <div className="project-card__footer">
          <div className="project-card__links">
            {project.liveUrl && (
              <a
                className="btn btn--sm btn--ghost"
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                onClick={(event) => event.stopPropagation()}
              >
                Live site
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
            <Link className="link-arrow" to={`/projects/${project.slug}`}>
              View case study
            </Link>
          </div>
          <Link
            to={`/projects/${project.slug}`}
            className="project-card__arrow"
            aria-label={`Open ${project.title}`}
            tabIndex={-1}
          >
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
