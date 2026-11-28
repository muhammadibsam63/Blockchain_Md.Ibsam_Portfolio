import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Blocks,
  Cable,
  Component,
  FileCode2,
  LayoutDashboard,
  MonitorSmartphone,
  Sparkles,
  Wallet,
} from 'lucide-react'
import Hero from '../../sections/Hero'
import Seo from '../../components/common/Seo'
import SectionHead from '../../components/common/SectionHead'
import ProjectCard from '../../components/cards/ProjectCard'
import ProfilePhoto from '../../components/common/ProfilePhoto'
import MagneticButton from '../../components/buttons/MagneticButton'
import LabStage from '../../three/LabStage'
import { usePortfolio } from '../../context/PortfolioContext'
import { seedServices } from '../../data/services'
import { initPageAnimations } from '../../animations/scrollAnimations'
import { revealCards } from '../../animations/cardAnimations'
import { siteConfig } from '../../config/siteConfig'

const SERVICE_ICONS = {
  FileCode2,
  Blocks,
  Wallet,
  LayoutDashboard,
  Component,
  MonitorSmartphone,
  Cable,
  Sparkles,
}

export default function Home() {
  const root = useRef(null)
  const workRef = useRef(null)
  const { projects, skills, profile, experience } = usePortfolio()

  const featured = useMemo(() => {
    const sorted = [...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    const flagged = sorted.filter((project) => project.featured)
    const rest = sorted.filter((project) => !project.featured)
    return [...flagged, ...rest].slice(0, 3)
  }, [projects])

  const blockchainSkills = useMemo(
    () => skills.filter((skill) => skill.category === 'Blockchain').slice(0, 6),
    [skills],
  )

  const domains = useMemo(() => {
    const groups = new Map()
    skills.forEach((skill) => {
      groups.set(skill.category, (groups.get(skill.category) || 0) + 1)
    })
    return Array.from(groups.entries())
  }, [skills])

  useEffect(() => {
    const cleanup = initPageAnimations(root.current)
    const cardsCleanup = revealCards(workRef.current)
    return () => {
      cleanup()
      cardsCleanup()
    }
  }, [])

  return (
    <div ref={root}>
      <Seo path="/" />

      <Hero />

      {/* ── 01 — POSITION ───────────────────────────────────────────── */}
      <section className="section section--manifesto" aria-labelledby="position-title">
        <div className="shell">
          <div className="manifesto">
            <aside className="manifesto__aside">
              <span className="mono">01 / Position</span>
              <span className="hairline" aria-hidden="true" />
              <p className="mono" style={{ lineHeight: 1.9 }}>
                SMART CONTRACTS
                <br />
                WEB3 INTERFACES
                <br />
                PRODUCT ENGINEERING
              </p>
              <Link to="/services" className="link-arrow">
                Capabilities
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </aside>

            <div className="manifesto__body">
              <h2 className="manifesto__text" id="position-title">
                I build the layer where trust becomes <em className="accent">interface</em>.
              </h2>
              <div className="prose">
                <p>
                  {profile.shortBio} My work starts at the contract — state, access, value movement —
                  and ends at the screen where someone signs, swaps, mints or verifies.
                </p>
                <p>
                  This site is a working archive: {projects.length} published references, an
                  engineering lab of small blockchain demonstrations, and a case-study format built to
                  be updated as verified detail becomes available.
                </p>
              </div>
              <div className="stats-row">
                <div className="stat">
                  <span className="stat__value">{String(projects.length).padStart(2, '0')}</span>
                  <span className="stat__label">Reference builds</span>
                </div>
                <div className="stat">
                  <span className="stat__value">{String(domains.length).padStart(2, '0')}</span>
                  <span className="stat__label">Skill domains</span>
                </div>
                <div className="stat">
                  <span className="stat__value">{String(skills.length).padStart(2, '0')}</span>
                  <span className="stat__label">Documented tools</span>
                </div>
                <div className="stat">
                  <span className="stat__value">{String(seedServices.length).padStart(2, '0')}</span>
                  <span className="stat__label">Engineering services</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 02 — SELECTED WORK ──────────────────────────────────────── */}
      <section className="section section--tight" aria-labelledby="work-title" ref={workRef}>
        <div className="shell">
          <SectionHead
            index="02 / SELECTED DIGITAL WORK"
            eyebrow="THE ARCHIVE"
            title="Selected projects, engineered end to end."
            aside="Reference builds across DeFi, NFTs, wallets, contract systems and Web3 interfaces. Every entry is published, linked and honestly labelled."
            id="work-title"
          />

          <div className="gallery" style={{ paddingBottom: 0 }}>
            {featured[0] && (
              <div className="gallery__item gallery__item--feature">
                <ProjectCard project={featured[0]} variant="feature" index={0} />
              </div>
            )}
            {featured.slice(1).map((project, index) => (
              <div className="gallery__item gallery__item--half" key={project.id}>
                <ProjectCard project={project} index={index + 1} />
              </div>
            ))}
          </div>

          <div className="archive-foot">
            <span className="mono">Archive complete — {projects.length} references</span>
            <MagneticButton to="/projects" variant="ghost">
              Open the full archive
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* ── 03 — THE ENGINEER ───────────────────────────────────────── */}
      <section className="section" aria-labelledby="about-preview-title">
        <div className="shell">
          <div className="split split--portrait">
            <div className="about-preview__portrait" data-reveal-image>
              <ProfilePhoto label="IB SAM / PORTRAIT 01" />
              <div className="about-preview__caption">
                <span className="mono">Original photograph</span>
                <span className="mono">Studio 01</span>
              </div>
            </div>

            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 20 }}>
                03 / The engineer
              </span>
              <h2 className="display--sm" id="about-preview-title" data-reveal-heading>
                A developer&apos;s discipline, an art director&apos;s <em className="accent">eye</em>.
              </h2>
              <div className="prose" style={{ marginTop: 22 }}>
                <p>{profile.journey}</p>
                <p className="muted">{profile.goals}</p>
              </div>
              <div className="about-preview__actions">
                <MagneticButton to="/about" variant="ghost">
                  Read the full profile
                </MagneticButton>
                <Link to="/resume" className="link-arrow">
                  View resume
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 04 — CAPABILITIES ───────────────────────────────────────── */}
      <section className="section section--tight" aria-labelledby="services-title">
        <div className="shell">
          <SectionHead
            index="04 / CAPABILITIES"
            eyebrow="ENGINEERING OFFER"
            title="What I can build with you."
            aside="Scoped honestly: contract work, integration, interface engineering and the motion layer that holds it together."
            id="services-title"
          />
          <div className="capability-list">
            {seedServices.map((service) => {
              const Icon = SERVICE_ICONS[service.icon] || Blocks
              return (
                <Link key={service.id} to="/services" className="capability-row" data-reveal-group="services">
                  <span className="capability-row__index mono">{service.index}</span>
                  <span className="capability-row__title">
                    <Icon size={15} aria-hidden="true" />
                    {service.title}
                  </span>
                  <span className="capability-row__summary">{service.summary}</span>
                  <span className="capability-row__arrow" aria-hidden="true">
                    <ArrowUpRight size={15} />
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 05 — STACK ──────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="stack-title">
        <div className="shell">
          <div className="split">
            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 20 }}>
                05 / Engineering stack
              </span>
              <h2 className="display--sm" id="stack-title" data-reveal-heading>
                Contracts underneath. Craft on top.
              </h2>
              <p className="lede" style={{ marginTop: 20, maxWidth: '46ch' }}>
                A stack chosen for clarity: Solidity and the EVM for logic, Ethers.js for the bridge,
                React and Vite for interfaces that stay fast.
              </p>
              <div className="stack-list" style={{ marginTop: 30 }}>
                {blockchainSkills.map((skill, index) => (
                  <Link to="/skills" className="stack-list__item" key={skill.id}>
                    <span className="mono">{String(index + 1).padStart(2, '0')}</span>
                    <span>{skill.name}</span>
                    <span className="mono" style={{ fontSize: 8.5 }}>
                      {skill.note}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="stack-domains">
                {domains.map(([name, count]) => (
                  <span className="chip" key={name}>
                    {name} · {count}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: 26 }}>
                <Link to="/skills" className="link-arrow">
                  Explore the full skill matrix
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="panel corner-ticks stage-panel">
              <div className="grid-lines stage-panel__grid" aria-hidden="true" />
              <LabStage className="absolute inset-0" />
              <div className="stage-panel__top">
                <span className="label">Blockchain environment / B</span>
              </div>
              <div className="stage-panel__bottom">
                <span className="mono">Nodes · Blocks · Pathways</span>
                <Link to="/lab" className="link-arrow">
                  Enter the lab
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 06 — DEVELOPMENT JOURNEY ────────────────────────────────── */}
      <section className="section section--tight" aria-labelledby="journey-title">
        <div className="shell">
          <SectionHead
            index="06 / DEVELOPMENT JOURNEY"
            eyebrow="THE PATH SO FAR"
            title="A record of practice, stated honestly."
            aside="Self-directed milestones and independent project work. Nothing here is presented as employment unless an organisation and period are recorded."
            id="journey-title"
          />
          <div className="journey">
            {experience.map((entry, index) => (
              <article className="journey__item" key={entry.id}>
                <div className="journey__marker" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="journey__body">
                  <div className="journey__head">
                    <h3>{entry.position}</h3>
                    <span className="mono">{entry.period}</span>
                  </div>
                  <span className="journey__org mono">{entry.organization}</span>
                  <p className="lede" style={{ fontSize: '0.94rem' }}>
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
          <div className="archive-foot">
            <span className="mono">Education and certifications stay empty until verified.</span>
            <MagneticButton to="/experience" variant="ghost">
              Full timeline
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* ── 07 — BLOCKCHAIN LAB PREVIEW ─────────────────────────────── */}
      <section className="section" aria-labelledby="lab-title">
        <div className="shell">
          <div className="lab-preview panel corner-ticks">
            <div className="lab-preview__stage" aria-hidden="true">
              <LabStage className="absolute inset-0" />
            </div>
            <div className="lab-preview__copy">
              <span className="eyebrow">Environment 03 / Blockchain Lab</span>
              <h2 className="display display--sm" id="lab-title">
                Blocks, nodes and transaction pathways — in motion.
              </h2>
              <p className="lede">
                A small engineering lab: hash a block, watch a transaction move from signature to
                receipt, and read the mechanics that most Web3 interfaces hide.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <MagneticButton to="/lab">Enter the lab</MagneticButton>
                <MagneticButton to="/services" variant="ghost">
                  Engineering services
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 08 — CONTACT CTA ────────────────────────────────────────── */}
      <section className="section section--tight" aria-labelledby="closing-title">
        <div className="shell">
          <div className="closing">
            <div>
              <span className="eyebrow">Open channel / 08</span>
              <h2 className="closing__title" id="closing-title">
                Available for Web3 engineering conversations<span className="accent">.</span>
              </h2>
              <p className="lede" style={{ maxWidth: '56ch', marginTop: 18 }}>
                If you are building a contract system, a wallet flow or a Web3 interface, the
                shortest route is a direct message. This site keeps no message database — email and
                WhatsApp go straight to me.
              </p>
            </div>
            <div className="closing__actions">
              <MagneticButton to="/contact">Contact me</MagneticButton>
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
