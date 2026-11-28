import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, Github, Instagram, Linkedin, Mail, MessageCircle } from 'lucide-react'
import { footerLinks, siteConfig } from '../../config/siteConfig'
import { usePortfolio } from '../../context/PortfolioContext'
import { footerEntrance, scrollRotation } from '../../animations/cinematic'

const SOCIALS = [
  { label: 'GitHub', href: siteConfig.socials.github, icon: Github },
  { label: 'LinkedIn', href: siteConfig.socials.linkedin, icon: Linkedin },
  { label: 'Instagram', href: siteConfig.socials.instagram, icon: Instagram },
  { label: 'WhatsApp', href: siteConfig.whatsapp, icon: MessageCircle },
  { label: 'Email', href: `mailto:${siteConfig.email}`, icon: Mail },
]

export default function Footer() {
  const { profile, settings } = usePortfolio()
  const root = useRef(null)

  useEffect(() => {
    const cleanup = footerEntrance(root.current)
    const spin = scrollRotation(root.current?.querySelector('[data-footer-plate]'), 18)
    return () => {
      cleanup()
      spin?.scrollTrigger?.kill()
      spin?.kill()
    }
  }, [])

  return (
    <footer className="footer footer--v2" ref={root}>
      <div className="shell">
        <div className="footer__cta" data-footer="cta">
          <div>
            <div className="eyebrow" style={{ marginBottom: 22 }}>
              Next step / 09
            </div>
            <h2 className="footer__question">
              Have a project
              <br />
              in <em className="accent">mind</em>?
            </h2>
          </div>
          <div className="footer__cta-actions">
            <Link to="/contact" className="footer__cta-link">
              <span>Start a conversation</span>
              <span className="footer__cta-arrow" aria-hidden="true">
                <ArrowUpRight size={22} />
              </span>
            </Link>
            <a
              className="btn btn--ghost btn--sm"
              href={siteConfig.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
            >
              WhatsApp
              <MessageCircle size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer__wordmark" aria-hidden="true" data-footer="wordmark">
          <span className="footer__wordmark-plate" data-footer-plate />
          <span className="wordmark__layer wordmark__layer--1">IBSAM</span>
          <span className="wordmark__layer wordmark__layer--2">IBSAM</span>
          <span className="wordmark__layer wordmark__layer--3">IBSAM</span>
          <span className="wordmark__layer wordmark__layer--4">
            IBSAM<sup>®</sup>
          </span>
        </div>

        <div className="footer__grid">
          <div className="footer__col footer__col--identity">
            <h3>Identity</h3>
            <p className="footer__name">{profile.name}</p>
            <p className="muted" style={{ fontSize: '0.86rem', lineHeight: 1.7, maxWidth: '34ch' }}>
              {settings.footerNote}
            </p>
            <p className="mono" style={{ marginTop: 14 }}>
              {siteConfig.location} · {siteConfig.availability}
            </p>
          </div>

          <div className="footer__col">
            <h3>Navigate</h3>
            <ul>
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer__link">
                    <span>{link.label}</span>
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3>Social</h3>
            <ul>
              {SOCIALS.map((social) => {
                const Icon = social.icon
                const external = social.href.startsWith('http')
                return (
                  <li key={social.label}>
                    <a
                      className="footer__link"
                      href={social.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer noopener' : undefined}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <Icon size={12} aria-hidden="true" />
                        {social.label}
                      </span>
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="footer__col">
            <h3>Direct</h3>
            <ul>
              <li>
                <a className="footer__link" href={`mailto:${siteConfig.email}`}>
                  <span style={{ wordBreak: 'break-all' }}>{siteConfig.email}</span>
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a className="footer__link" href={`tel:${siteConfig.phone}`}>
                  <span>{siteConfig.phoneIntl}</span>
                  <ArrowUpRight size={11} aria-hidden="true" />
                </a>
              </li>
              <li>
                <Link className="footer__link" to="/resume">
                  <span>Resume / CV</span>
                  <ArrowUpRight size={11} aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link className="footer__link" to="/login">
                  <span>Control studio</span>
                  <ArrowUpRight size={11} aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} IBSAM® — All rights reserved</span>
          <span className="footer__signature">{siteConfig.title}</span>
          <button
            type="button"
            className="footer__top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top
            <ArrowUp size={12} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
