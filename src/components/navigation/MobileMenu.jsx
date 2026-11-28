import { useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowUpRight, X } from 'lucide-react'
import { navLinks, siteConfig, footerLinks } from '../../config/siteConfig'
import { useEscape, useLockBodyScroll } from '../../hooks/useAsset'

export default function MobileMenu({ onClose }) {
  const ref = useRef(null)
  useLockBodyScroll(true)
  useEscape(onClose, true)

  useEffect(() => {
    ref.current?.querySelector('a, button')?.focus()
  }, [])

  return (
    <div className="mobile-menu" id="mobile-menu" ref={ref}>
      <div className="mobile-menu__top">
        <Link to="/" className="brand" onClick={onClose}>
          <span className="brand__mark">IBSAM</span>
          <span className="brand__sub">®</span>
        </Link>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Mobile primary">
        {navLinks.map((link, index) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            onClick={onClose}
            className="mobile-menu__link"
          >
            <span className="mobile-menu__index">{String(index + 1).padStart(2, '0')}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mobile-menu__footer">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {footerLinks.slice(0, 3).map((link) => (
            <Link key={link.to} to={link.to} className="chip" onClick={onClose}>
              {link.label}
            </Link>
          ))}
        </div>
        <a className="link-arrow" href={`mailto:${siteConfig.email}`}>
          {siteConfig.email}
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <a
          className="link-arrow"
          href={siteConfig.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
        >
          WhatsApp
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
