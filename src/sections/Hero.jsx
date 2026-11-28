import { Fragment, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Github, Instagram, Linkedin, Mail } from 'lucide-react'
import { siteConfig } from '../config/siteConfig'
import { usePortfolio } from '../context/PortfolioContext'
import MagneticButton from '../components/buttons/MagneticButton'
import ProfilePhoto from '../components/common/ProfilePhoto'
import StageFallback from '../components/common/StageFallback'
import { createHeroTimeline, createFloatingDrift } from '../animations/heroTimeline'

const HeroStage = lazy(() => import('../three/HeroStage'))

const HEADLINE = ["I", 'Build', "What's", 'Next.']
const HIGHLIGHTED = new Set(['Next.'])

const METADATA = [
  { label: 'Status', value: 'Independent developer' },
  { label: 'Discipline', value: 'Blockchain / Web3' },
  { label: 'Base', value: 'Karachi, Pakistan' },
  { label: 'Availability', value: 'Open to opportunities' },
]

export default function Hero() {
  const root = useRef(null)
  const { profile } = usePortfolio()
  const [stageReady, setStageReady] = useState(false)

  useEffect(() => {
    const idle =
      window.requestIdleCallback?.(() => setStageReady(true), { timeout: 1400 }) ||
      window.setTimeout(() => setStageReady(true), 420)
    return () => {
      if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle)
      if (typeof idle === 'number') window.clearTimeout(idle)
    }
  }, [])

  useEffect(() => {
    const timeline = createHeroTimeline(root.current)
    const tags = root.current?.querySelectorAll('[data-hero="tag"]')
    const drift = createFloatingDrift(tags)
    return () => {
      timeline?.kill()
      drift?.kill()
    }
  }, [])

  return (
    <section className="hero hero--v2" ref={root} aria-labelledby="hero-title">
      {/* Environment 01 — cinematic blockchain architecture, kept behind glass */}
      <div className="hero__field" data-hero="stage" aria-hidden="true">
        {stageReady ? (
          <Suspense fallback={<StageFallback />}>
            <HeroStage />
          </Suspense>
        ) : (
          <StageFallback />
        )}
      </div>
      <div className="hero__field-veil" aria-hidden="true" />

      <div className="shell hero__frame">
        <div className="hero__col hero__col--copy">
          <div className="hero__topline">
            <span className="hero__index mono" data-hero="eyebrow">
              01 / PORTFOLIO — 2026
            </span>
            <span className="hero__rule" aria-hidden="true" />
            <span className="hero__status mono">
              <span className="status-dot" aria-hidden="true" />
              {siteConfig.availability}
            </span>
          </div>

          <h1 className="hero__display" id="hero-title" data-hero="heading" aria-label={HEADLINE.join(' ')}>
            {HEADLINE.map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <span className="hero__word" aria-hidden="true">
                  <span
                    data-word-span
                    className={HIGHLIGHTED.has(word) ? 'hero__accent' : undefined}
                  >
                    {word}
                  </span>
                </span>{' '}
              </Fragment>
            ))}
          </h1>

          <p className="hero__role" data-hero="role">
            <span>Blockchain developer</span>
            <span className="dot" aria-hidden="true" />
            <span>Web3 engineer</span>
            <span className="dot" aria-hidden="true" />
            <span>Solidity</span>
          </p>

          <p className="hero__intro" data-hero="intro">
            {profile.intro}
          </p>

          <div className="hero__ctas" data-hero="cta">
            <MagneticButton to="/projects" variant="primary" className="btn--lg">
              Explore my work
            </MagneticButton>
            <MagneticButton to="/contact" variant="ghost" className="btn--lg">
              Let&apos;s connect
            </MagneticButton>
          </div>

          <dl className="hero__metagrid">
            {METADATA.map((item) => (
              <div className="hero__metacell" key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hero__socials" data-hero="social">
            <span className="mono hero__socials-label" data-hero="meta-line">
              Elsewhere
            </span>
            <a className="icon-link" href={siteConfig.socials.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub">
              <Github size={14} aria-hidden="true" />
            </a>
            <a className="icon-link" href={siteConfig.socials.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
              <Linkedin size={14} aria-hidden="true" />
            </a>
            <a className="icon-link" href={siteConfig.socials.instagram} target="_blank" rel="noreferrer noopener" aria-label="Instagram">
              <Instagram size={14} aria-hidden="true" />
            </a>
            <a className="icon-link" href={`mailto:${siteConfig.email}`} aria-label="Send an email">
              <Mail size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero__col hero__col--portrait">
          <div className="hero__portrait" data-hero="portrait">
            <div className="hero__portrait-rule" aria-hidden="true" />
            <ProfilePhoto eager showLabel={false} />
            <div className="hero__portrait-meta">
              <span>{profile.name}</span>
              <span>Portrait / original</span>
            </div>

            <div className="hero__tags">
              <div className="floating-tag" data-hero="tag">
                <b>IBSAM® / 01</b>
                <span>Independent studio</span>
              </div>
              <div className="floating-tag" data-hero="tag">
                <b>EVM / SOLIDITY</b>
                <span>Contract layer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero__baseline">
        <span className="hero__scroll" data-hero="scroll">
          <span className="hero__scroll-line" aria-hidden="true" />
          <span>Scroll to explore</span>
          <ArrowDown size={11} aria-hidden="true" />
        </span>
        <Link to="/projects" className="hero__next mono">
          Next — selected work
          <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
