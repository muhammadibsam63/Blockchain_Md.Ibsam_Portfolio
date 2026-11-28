import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Briefcase,
  Database,
  FolderKanban,
  Inbox,
  Images,
  RefreshCw,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { useAdmin } from '../../context/AdminContext'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'

export default function Dashboard() {
  const {
    projects,
    skills,
    experience,
    education,
    certifications,
    profile,
    isServer,
    lastSyncedAt,
    refresh,
    needsSeeding,
  } = usePortfolio()
  const { session } = useAdmin()
  const [health, setHealth] = useState(null)
  const [counts, setCounts] = useState({ media: null, messages: null })
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    let active = true
    api
      .health()
      .then((response) => active && setHealth(response.data))
      .catch(() => active && setHealth(null))
    if (isServer) {
      Promise.allSettled([api.media.list(), api.contact.messages()]).then(([media, messages]) => {
        if (!active) return
        setCounts({
          media: media.status === 'fulfilled' ? media.value.meta.total : null,
          messages:
            messages.status === 'fulfilled'
              ? messages.value.data.filter((message) => message.status === 'unread').length
              : null,
        })
      })
    }
    return () => {
      active = false
    }
  }, [isServer])

  const stats = [
    { label: 'Projects', value: projects.length, icon: FolderKanban, to: '/admin/projects' },
    { label: 'Skills', value: skills.length, icon: Sparkles, to: '/admin/skills' },
    { label: 'Experience', value: experience.length, icon: Briefcase, to: '/admin/experience' },
    { label: 'Education', value: education.length, icon: BookOpen, to: '/admin/education' },
    { label: 'Certifications', value: certifications.length, icon: Award, to: '/admin/certifications' },
    { label: 'Media files', value: counts.media ?? '—', icon: Images, to: '/admin/media' },
  ]

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">OVERVIEW</span>
          <h1 className="admin-title">Control studio</h1>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="mono" style={{ display: 'block' }}>
            SIGNED IN
          </span>
          <span style={{ fontSize: '0.85rem' }}>{session?.email}</span>
        </div>
      </div>

      <AdminBanner />

      <div className="admin-grid" style={{ marginTop: 20 }}>
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.label} to={stat.to} className="admin-card">
              <Icon size={16} color="var(--accent)" aria-hidden="true" />
              <span className="admin-card__value">
                {typeof stat.value === 'number' ? String(stat.value).padStart(2, '0') : stat.value}
              </span>
              <span className="mono">{stat.label}</span>
            </Link>
          )
        })}
      </div>

      <div
        className="admin-grid"
        style={{ marginTop: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
      >
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={15} color="var(--accent)" aria-hidden="true" />
            <span className="mono">DATABASE</span>
          </div>
          <span className="admin-card__value" style={{ fontSize: '1.4rem' }}>
            {health?.database?.connected ? health.database.name : isServer ? 'Connected' : 'Offline'}
          </span>
          <p className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.7 }}>
            {health
              ? `Cloudinary: ${health.integrations.cloudinary ? 'configured' : 'local storage'} · Email: ${
                  health.integrations.email ? 'configured' : 'inbox only'
                }`
              : 'Health endpoint unreachable.'}
          </p>
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Inbox size={15} color="var(--accent)" aria-hidden="true" />
            <span className="mono">UNREAD MESSAGES</span>
          </div>
          <span className="admin-card__value" style={{ fontSize: '1.4rem' }}>
            {counts.messages ?? '—'}
          </span>
          <p className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.7 }}>
            Contact form submissions stored by the API.
          </p>
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RefreshCw size={15} color="var(--accent)" aria-hidden="true" />
            <span className="mono">LAST SYNC</span>
          </div>
          <span className="admin-card__value" style={{ fontSize: '1.1rem' }}>
            {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : 'never'}
          </span>
          <button
            type="button"
            className="btn btn--sm"
            disabled={refreshing}
            onClick={async () => {
              setRefreshing(true)
              await refresh()
              setRefreshing(false)
            }}
          >
            {refreshing ? 'Refreshing…' : 'Refresh now'}
          </button>
        </div>
      </div>

      {needsSeeding && isServer && (
        <div className="panel" style={{ padding: 20, marginTop: 20, display: 'grid', gap: 10 }}>
          <h2 style={{ fontSize: '1rem' }}>The database is empty</h2>
          <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>
            The public site is currently serving the content bundled with the build. Import it once to
            make MongoDB the source of truth.
          </p>
          <Link to="/admin/settings" className="btn btn--primary btn--sm" style={{ justifySelf: 'start' }}>
            Import bundled content
          </Link>
        </div>
      )}

      <div style={{ marginTop: 28 }}>
        <div className="admin-toolbar">
          <h2 style={{ fontSize: '1.1rem' }}>Recent projects</h2>
          <Link to="/admin/projects" className="link-arrow">
            Manage projects
          </Link>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Published</th>
                <th>Featured</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 20 }}>
                    No projects yet.
                  </td>
                </tr>
              )}
              {projects
                .slice()
                .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
                .slice(0, 6)
                .map((project) => (
                  <tr key={project.id}>
                    <td>{project.title}</td>
                    <td className="mono" style={{ textTransform: 'none' }}>
                      {project.category}
                    </td>
                    <td>
                      <span className="chip">{project.status}</span>
                    </td>
                    <td>{project.published === false ? 'Draft' : 'Live'}</td>
                    <td>{project.featured ? 'Yes' : '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Shortcuts</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link className="btn btn--sm" to="/admin/profile">
            <UserRound size={12} aria-hidden="true" /> Profile &amp; photo
          </Link>
          <Link className="btn btn--sm" to="/admin/projects">
            <FolderKanban size={12} aria-hidden="true" /> Projects
          </Link>
          <Link className="btn btn--sm" to="/admin/media">
            <Images size={12} aria-hidden="true" /> Media library
          </Link>
          <Link className="btn btn--sm" to="/admin/cv">
            CV upload
          </Link>
          <Link className="btn btn--sm" to="/admin/backup">
            Backup
          </Link>
        </div>
      </div>

      <p className="mono" style={{ marginTop: 22, lineHeight: 1.9 }}>
        PROFILE FIELDS: {Object.keys(profile).length} · API:{' '}
        {isServer ? 'ONLINE' : 'OFFLINE'} · MODE: {isServer ? 'SERVER' : 'LOCAL CACHE'}
      </p>
    </div>
  )
}
