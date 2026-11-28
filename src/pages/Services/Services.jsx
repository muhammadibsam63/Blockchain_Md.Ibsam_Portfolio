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
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import { seedServices } from '../../data/services'
import { siteConfig } from '../../config/siteConfig'

const ICONS = {
  FileCode2,
  Blocks,
  Wallet,
  LayoutDashboard,
  Component,
  MonitorSmartphone,
  Cable,
  Sparkles,
}

const STEPS = [
  {
    title: 'Scope',
    body: 'A short written brief: what the contract must guarantee, who interacts with it, what the interface has to show.',
  },
  {
    title: 'Design the state',
    body: 'Contract state, access rules and failure paths are defined before any interface work begins.',
  },
  {
    title: 'Build in layers',
    body: 'Contracts and tests first, then the data bridge, then the interface and its motion layer.',
  },
  {
    title: 'Verify and hand over',
    body: 'Local chain tests, responsive checks, reduced-motion behaviour and a documented handover.',
  },
]

export default function Services() {
  return (
    <div>
      <Seo
        title="Services"
        description="Smart contract development, Web3 frontend engineering, wallet integration, blockchain UI and React application work by Muhammad Ibsam."
        path="/services"
      />

      <PageHead
        eyebrow="ENGAGEMENT / 06"
        title="Eight ways to build the next layer."
        lede="Honest scopes: contract logic, wallet and signing flows, chain-data interfaces, and the frontend engineering that holds them together."
        meta="INDEPENDENT / REMOTE-FRIENDLY"
        crumbs={[{ label: 'Services' }]}
      >
        <MagneticButton to="/contact" size="sm">
          Start a conversation
        </MagneticButton>
      </PageHead>

      <section className="section section--tight">
        <div className="shell">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 1,
              background: 'var(--line)',
              border: '1px solid var(--line)',
            }}
          >
            {seedServices.map((service) => {
              const Icon = ICONS[service.icon] || Blocks
              return (
                <article
                  key={service.id}
                  style={{
                    background: 'rgba(10,16,24,0.94)',
                    padding: 'clamp(22px, 2.6vw, 32px)',
                    display: 'grid',
                    gap: 12,
                    alignContent: 'start',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Icon size={19} color="var(--arctic)" aria-hidden="true" />
                    <span className="mono">{service.index}</span>
                  </div>
                  <h2 style={{ fontSize: '1.18rem' }}>{service.title}</h2>
                  <p className="muted" style={{ fontSize: '0.88rem', lineHeight: 1.75 }}>
                    {service.summary}
                  </p>
                  <span
                    className="mono"
                    style={{
                      textTransform: 'none',
                      letterSpacing: '0.02em',
                      color: 'rgba(174,187,200,0.62)',
                    }}
                  >
                    {service.detail}
                  </span>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow" style={{ marginBottom: 18 }}>
                WORKING METHOD
              </div>
              <h2 className="section-head__title" id="process-title" data-reveal-heading>
                Four phases, no theatre.
              </h2>
            </div>
            <div className="section-head__aside">
              <span className="section-head__index">07 / PROCESS</span>
              <p className="lede">
                Every phase produces something reviewable. No phase depends on a hidden backend that
                this site pretends to have.
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 18,
            }}
          >
            {STEPS.map((step, index) => (
              <div key={step.title} className="panel" style={{ padding: 22, display: 'grid', gap: 10 }}>
                <span className="mono" style={{ color: 'var(--arctic)' }}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 style={{ fontSize: '1.05rem' }}>{step.title}</h3>
                <p className="muted" style={{ fontSize: '0.86rem', lineHeight: 1.7 }}>
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div
            className="panel corner-ticks"
            style={{ padding: 'clamp(24px, 4vw, 48px)', display: 'grid', gap: 20 }}
          >
            <span className="eyebrow">SCOPE NOTE</span>
            <h2 className="display display--sm">Clear scope beats a long proposal.</h2>
            <p className="lede" style={{ maxWidth: '56ch' }}>
              Send the problem, the chain and the deadline you are working toward. If something is
              outside my current depth, I will say so before taking the work.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <MagneticButton to="/contact">Contact me</MagneticButton>
              <a className="btn btn--ghost" href={`mailto:${siteConfig.email}`}>
                {siteConfig.email}
              </a>
            </div>
            <Link to="/projects" className="link-arrow">
              Review the archive first
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
