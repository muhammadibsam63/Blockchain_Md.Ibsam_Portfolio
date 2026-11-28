import { useEffect, useState } from 'react'
import { Database, Download, HardDrive, Save, ShieldCheck, UploadCloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import AdminBanner from '../../dashboard/AdminBanner'
import { formatBytes } from '../../utils/format'

export default function AdminSettings() {
  const {
    settings,
    updateSettings,
    exportData,
    footprint,
    isServer,
    needsSeeding,
    publishBundle,
    refresh,
  } = usePortfolio()
  const { push } = useToast()
  const [form, setForm] = useState({ ...settings })
  const [busy, setBusy] = useState(false)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    setForm({ ...settings })
  }, [settings])

  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    const result = await updateSettings(form)
    setBusy(false)
    if (result?.ok) push(isServer ? 'Settings published to the database.' : 'Settings saved in this browser.', 'success')
    else push(result?.error || 'The settings could not be saved.', 'error')
  }

  const publish = async () => {
    setSeeding(true)
    const result = await publishBundle()
    setSeeding(false)
    if (result.ok) {
      push(
        `Imported ${result.counts?.projects ?? ''} projects and ${
          result.counts?.skills ?? ''
        } skills into MongoDB.`,
        'success',
      )
      refresh()
    } else {
      push(result.error || 'Import failed.', 'error')
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">SYSTEM</span>
          <h1 className="admin-title">Website settings</h1>
        </div>
        <span className={`admin-status ${isServer ? 'is-online' : 'is-offline'}`}>
          {isServer ? 'DATABASE LIVE' : 'API OFFLINE'}
        </span>
      </div>

      <AdminBanner />

      <form onSubmit={save} className="admin-form" style={{ marginTop: 20 }}>
        <div className="panel" style={{ padding: 22, display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1rem' }}>Site metadata</h2>
          <div className="field">
            <label htmlFor="settings-title">Default document title</label>
            <input
              id="settings-title"
              className="input"
              value={form.siteTitle || ''}
              onChange={(event) => setForm((current) => ({ ...current, siteTitle: event.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="settings-description">Meta description</label>
            <textarea
              id="settings-description"
              className="textarea"
              rows={3}
              value={form.siteDescription || ''}
              onChange={(event) =>
                setForm((current) => ({ ...current, siteDescription: event.target.value }))
              }
            />
          </div>
          <div className="admin-form__grid">
            <div className="field">
              <label htmlFor="settings-url">Canonical site URL</label>
              <input
                id="settings-url"
                className="input"
                value={form.siteUrl || ''}
                placeholder="https://yourdomain.com"
                onChange={(event) => setForm((current) => ({ ...current, siteUrl: event.target.value }))}
              />
            </div>
            <div className="field">
              <label htmlFor="settings-og">Open Graph image URL</label>
              <input
                id="settings-og"
                className="input"
                value={form.ogImage || ''}
                placeholder="/images/ibsam-profile.jpg"
                onChange={(event) => setForm((current) => ({ ...current, ogImage: event.target.value }))}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="settings-footer">Footer note</label>
            <input
              id="settings-footer"
              className="input"
              value={form.footerNote || ''}
              onChange={(event) => setForm((current) => ({ ...current, footerNote: event.target.value }))}
            />
          </div>
          <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
            <Save size={14} aria-hidden="true" />
            {busy ? 'Publishing…' : 'Save settings'}
          </button>
        </div>
      </form>

      <div className="panel" id="publish-bundle" style={{ padding: 22, marginTop: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <UploadCloud size={16} color="var(--accent)" aria-hidden="true" />
          <h2 style={{ fontSize: '1rem' }}>Content source</h2>
        </div>
        <p className="muted" style={{ fontSize: '0.84rem', lineHeight: 1.7, maxWidth: '72ch' }}>
          The public site reads its projects, skills, timeline, profile and settings from MongoDB. On a
          fresh database those collections are empty, so the site still renders the content bundled
          with the build. Import that content once to make the database the single source of truth —
          after this, editing anything here changes the live site immediately.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--primary" onClick={publish} disabled={!isServer || seeding}>
            <Database size={14} aria-hidden="true" />
            {seeding ? 'Importing…' : needsSeeding ? 'Import bundled content' : 'Re-import bundled content'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              const result = await exportData()
              push(result.ok ? 'Backup downloaded.' : 'Export failed.', result.ok ? 'success' : 'error')
            }}
          >
            <Download size={14} aria-hidden="true" />
            Download backup
          </button>
          <Link className="btn btn--ghost" to="/admin/backup">
            Restore a backup
          </Link>
        </div>
        {!isServer && (
          <p className="field-error">Start the API to import or publish settings to the database.</p>
        )}
      </div>

      <div className="admin-grid" style={{ marginTop: 20 }}>
        <div className="admin-card">
          <HardDrive size={15} color="var(--accent)" aria-hidden="true" />
          <span className="admin-card__value" style={{ fontSize: '1.6rem' }}>
            {formatBytes(footprint)}
          </span>
          <span className="mono">OFFLINE CACHE</span>
          <p className="muted" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
            Local copy of the last published content, used when the API cannot be reached.
          </p>
        </div>
        <div className="admin-card">
          <Database size={15} color="var(--accent)" aria-hidden="true" />
          <span className="admin-card__value" style={{ fontSize: '1.6rem' }}>
            {isServer ? 'MongoDB' : 'Local'}
          </span>
          <span className="mono">ACTIVE SOURCE</span>
          <p className="muted" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
            {isServer
              ? 'Every save is written to the database and reflected on the public pages.'
              : 'The backend is unreachable; edits stay in this browser until it returns.'}
          </p>
        </div>
      </div>

      <div className="panel" style={{ padding: 22, marginTop: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={16} color="var(--accent)" aria-hidden="true" />
          <h2 style={{ fontSize: '1rem' }}>Security model</h2>
        </div>
        <ul className="admin-list">
          {[
            'Passwords are hashed with bcrypt (cost 12) on the server; nothing is checked in the browser.',
            'The session is a random token in an HttpOnly, SameSite=Lax cookie; only its HMAC is stored.',
            'Every mutating request needs a matching CSRF token and an allowed Origin.',
            'Sign-in is rate limited, and five failed attempts lock the account for 15 minutes.',
            'Admin accounts and sessions are never included in a backup file.',
          ].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link to="/admin/security" className="link-arrow" style={{ justifySelf: 'start' }}>
          Manage password and sessions
        </Link>
      </div>
    </div>
  )
}
