import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { navLinks, siteConfig } from '../../config/siteConfig'
import { initScrollProgress } from '../../animations/navigationAnimations'
import MobileMenu from './MobileMenu'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const progressRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => initScrollProgress(progressRef.current), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <>
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />
      <header className={`nav ${scrolled || menuOpen ? 'nav--solid' : ''}`}>
        <div className="shell nav__inner">
          <Link to="/" className="brand" aria-label="IBSAM — home">
            <span className="brand__mark">IBSAM</span>
            <span className="brand__sub" aria-hidden="true">
              ®
            </span>
            <span className="brand__rule" aria-hidden="true" />
            <span className="brand__sub brand__sub--loc">{siteConfig.location}</span>
          </Link>

          <nav className="nav__links" aria-label="Primary">
            {navLinks.map((link, index) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
              >
                <span className="nav__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="nav__label">{link.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="nav__actions">
            <Link to="/contact" className="btn btn--sm btn--accent nav__cta">
              Let&apos;s talk
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="nav__toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'fixed', inset: 0, zIndex: 120 }}
          >
            <MobileMenu onClose={() => setMenuOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
