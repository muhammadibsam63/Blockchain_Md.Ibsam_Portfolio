import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Compass, Target, Wrench } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import ProfilePhoto from '../../components/common/ProfilePhoto'
import DepthFrame from '../../components/common/DepthFrame'
import MagneticButton from '../../components/buttons/MagneticButton'
import SectionHead from '../../components/common/SectionHead'
import { usePortfolio } from '../../context/PortfolioContext'
import { initPageAnimations } from '../../animations/scrollAnimations'
import { drawTimeline } from '../../animations/scrollAnimations'
import { initCinematic } from '../../animations/cinematic'
import { siteConfig } from '../../config/siteConfig'

const PRINCIPLES = [
  {
    title: 'Verify before claiming',
    body: 'A project is labelled a reference until ownership, dates and stack are confirmed. This portfolio would rather show an empty field than an invented one.',
  },
  {
    title: 'Contract clarity first',
    body: 'State, access and value movement are decided before the interface is drawn. A beautiful screen cannot rescue unclear contract logic.',
  },
  {
    title: 'Interface as explanation',
    body: 'Addresses, balances and transaction states should be readable. Formatting and feedback are part of the engineering, not decoration.',
  },
  {
    title: 'Motion with restraint',
    body: 'Animation exists to direct attention and to show structure. It is reduced or removed entirely when a visitor asks for less motion.',
  },
]

export default function About() {
  const root = useRef(null)
  const timelineRef = useRef(null)
  const { profile, experience } = usePortfolio()

  useEffect(() => {
    const cleanup = initPageAnimations(root.current)
    const cinemaCleanup = initCinematic(root.current)
    const timelineCleanup = drawTimeline(timelineRef.current)
    return () => {
      cleanup()
      cinemaCleanup()
      timelineCleanup()
    }
  }, [])

  return (
    <div ref={root}>
      <Seo
        title="About"
        description="Muhammad Ibsam — blockchain and Web3 engineer working between Solidity contracts and React interfaces."
        path="/about"
      />

      <PageHead
        eyebrow="PROFILE / 01"
        title="An engineer's discipline, an art director's eye."
        lede="I work on the layer where contract logic becomes something a person can use: wallet connection, transaction state, readable data and an interface that explains itself."
        meta="IB SAM® — INDEPENDENT / PAKISTAN"
        crumbs={[{ label: 'About' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          <div className="split" style={{ alignItems: 'start' }}>
            <div style={{ position: 'sticky', top: 110 }}>
              <div data-cine-mask>
                <DepthFrame label="PORTRAIT / 01 — DIMENSIONAL FRAME" intensity={7}>
                  <div data-cine-parallax="18">
                    <ProfilePhoto label="ORIGINAL PORTRAIT / 01" />
                  </div>
                </DepthFrame>
              </div>
              <div className="about-preview__caption">
                <span className="mono">{profile.name}</span>
                <span className="mono">PORTRAIT / ORIGINAL</span>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
                <MagneticButton to="/contact" size="sm">
                  Contact
                </MagneticButton>
                <MagneticButton to="/resume" variant="ghost" size="sm">
                  Resume
                </MagneticButton>
              </div>
            </div>

            <div>
              <span className="mono">THE SHORT VERSION</span>
              <h2 className="display display--sm" style={{ marginTop: 16 }}>
                {profile.title.split(' / ')[0]}
                <br />
                <span className="serif accent">{profile.title.split(' / ')[1] || 'Web3 Engineer'}</span>
              </h2>
              <div className="prose" style={{ marginTop: 26 }}>
                <p>{profile.intro}</p>
                <p>{profile.journey}</p>
              </div>

              <div className="stats-row" style={{ marginTop: 34, borderTop: '1px solid var(--line)' }}>
                <div className="stat">
                  <span className="stat__label">Focus</span>
                  <span className="stat__value" style={{ fontSize: '1.15rem' }}>
                    Smart contracts
                  </span>
                </div>
                <div className="stat">
                  <span className="stat__label">Frontend</span>
                  <span className="stat__value" style={{ fontSize: '1.15rem' }}>
                    React &amp; Vite
                  </span>
                </div>
                <div className="stat">
                  <span className="stat__label">Chain</span>
                  <span className="stat__value" style={{ fontSize: '1.15rem' }}>
                    Ethereum / EVM
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 18, marginTop: 34 }}>
                <div className="panel" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <Compass size={15} color="var(--arctic)" aria-hidden="true" />
                    <h3 style={{ fontSize: '1rem' }}>Interests</h3>
                  </div>
                  <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.75 }}>{profile.interests}</p>
                </div>
                <div className="panel" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <Target size={15} color="var(--arctic)" aria-hidden="true" />
                    <h3 style={{ fontSize: '1rem' }}>Objectives</h3>
                  </div>
                  <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.75 }}>{profile.goals}</p>
                </div>
                <div className="panel" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <Wrench size={15} color="var(--arctic)" aria-hidden="true" />
                    <h3 style={{ fontSize: '1rem' }}>Working stack</h3>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['Solidity', 'Foundry', 'Ethers.js', 'React', 'Vite', 'Tailwind CSS', 'Git'].map(
                      (item) => (
                        <span className="chip" key={item}>
                          {item}
                        </span>
                      ),
                    )}
                  </div>
                  <Link to="/skills" className="link-arrow" style={{ marginTop: 16 }}>
                    Full skill matrix
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="journey-title">
        <div className="shell">
          <SectionHead
            index="02 / LEARNING PATH"
            eyebrow="THE JOURNEY"
            title="A learning timeline, stated honestly."
            aside="These are self-directed milestones, not employment claims. If professional experience is added later, it appears here with the same clarity."
            id="journey-title"
          />
          <div className="timeline" ref={timelineRef}>
            {experience.map((entry) => (
              <article className="timeline__item" key={entry.id}>
                <div className="timeline__period">
                  {entry.period}
                  {entry.current && (
                    <span className="chip chip--accent" style={{ marginTop: 10, display: 'inline-flex' }}>
                      Current
                    </span>
                  )}
                </div>
                <div className="timeline__body">
                  <h3 className="timeline__role">{entry.position}</h3>
                  <span className="timeline__org">{entry.organization}</span>
                  <p className="lede" style={{ fontSize: '0.94rem', marginTop: 4 }}>
                    {entry.description}
                  </p>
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
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="principles-title">
        <div className="shell">
          <SectionHead
            index="03 / PRINCIPLES"
            eyebrow="HOW I WORK"
            title="Four rules that shape the build."
            aside="Not slogans — constraints applied to this site, the case studies and the code behind them."
            id="principles-title"
          />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 1,
              background: 'var(--line)',
              border: '1px solid var(--line)',
            }}
          >
            {PRINCIPLES.map((principle, index) => (
              <div key={principle.title} style={{ background: 'rgba(10,16,24,0.92)', padding: 26 }}>
                <span className="mono" style={{ color: 'var(--arctic)' }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 style={{ fontSize: '1.1rem', margin: '18px 0 12px' }}>{principle.title}</h3>
                <p className="muted" style={{ fontSize: '0.87rem', lineHeight: 1.75 }}>
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="panel corner-ticks" style={{ padding: 'clamp(24px, 4vw, 48px)', display: 'grid', gap: 18 }}>
            <span className="eyebrow">DIRECT LINE</span>
            <h2 className="display display--sm">Let's build something verifiable.</h2>
            <p className="lede" style={{ maxWidth: '52ch' }}>
              Email, WhatsApp or the contact form — all three reach the same inbox. No message
              database sits behind this site.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <MagneticButton to="/contact">Open contact</MagneticButton>
              <MagneticButton href={`mailto:${siteConfig.email}`} variant="ghost" icon={false}>
                {siteConfig.email}
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
