import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { usePortfolio } from '../context/PortfolioContext'
import PageLoader from '../components/common/PageLoader'
import Seo from '../components/common/Seo'
import { siteConfig } from '../config/siteConfig'

const GROUPS = [
  {
    label: 'Content',
    items: [
      { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { to: '/admin/profile', label: 'Profile', icon: UserRound },
      { to: '/admin/skills', label: 'Skills', icon: Sparkles },
      { to: '/admin/experience', label: 'Experience', icon: Briefcase },
      { to: '/admin/education', label: 'Education', icon: BookOpen },
      { to: '/admin/certifications', label: 'Certifications', icon: Award },
      { to: '/admin/cv', label: 'CV / Resume', icon: FileText },
    ],
  },
  {
    label: 'Media & messages',
    items: [
      { to: '/admin/media', label: 'Media library', icon: Images },
      { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/settings', label: 'Website settings', icon: Settings },
      { to: '/admin/backup', label: 'Backup & restore', icon: Save },
      { to: '/admin/logs', label: 'Activity logs', icon: ListOrdered },
      { to: '/admin/security', label: 'Security', icon: ShieldCheck },
    ],
  },
]

export default function AdminLayout() {
  const { isAuthenticated, checking, session, logout } = useAdmin()
  const { isServer, serverStatus } = usePortfolio()

  if (checking) return <PageLoader label="Checking session" />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <>
      <Seo title="Portfolio admin" path="/admin/dashboard" noindex />
      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <Link to="/admin/dashboard" className="brand" style={{ marginBottom: 18, paddingInline: 6 }}>
            <span className="brand__mark">IBSAM</span>
            <span className="brand__sub">®</span>
          </Link>

          {GROUPS.map((group) => (
            <div key={group.label} style={{ marginBottom: 14 }}>
              <span className="mono" style={{ paddingInline: 6, display: 'block', marginBottom: 6 }}>
                {group.label.toUpperCase()}
              </span>
              <nav style={{ display: 'grid', gap: 2 }} aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <Icon size={14} aria-hidden="true" />
                        {item.label}
                      </span>
                    </NavLink>
                  )
                })}
              </nav>
            </div>
          ))}

          <div
            className="admin-sidebar__footer"
            style={{ marginTop: 'auto', display: 'grid', gap: 8, paddingTop: 16 }}
          >
            <span className={`admin-status ${isServer ? 'is-online' : 'is-offline'}`}>
              {serverStatus === 'checking' ? 'CONNECTING' : isServer ? 'DATABASE LIVE' : 'API OFFLINE'}
            </span>
            <a href="/" target="_blank" rel="noreferrer noopener" className="admin-nav-link">
              Public site
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="admin-nav-link"
              onClick={logout}
              style={{ width: '100%', background: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              Sign out
              <LogOut size={12} aria-hidden="true" />
            </button>
            <span className="mono" style={{ paddingInline: 12, lineHeight: 1.8 }}>
              {session?.email}
              <br />
              {session?.role?.toUpperCase() || 'ADMIN'}
            </span>
          </div>
        </aside>

        <main className="admin-main">
          <Outlet />
          <footer style={{ marginTop: 40, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
            <span className="mono">
              IBSAM® CONTROL STUDIO · {siteConfig.name} · SESSION AUTHENTICATED
            </span>
          </footer>
        </main>
      </div>
    </>
  )
}
