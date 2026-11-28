import { useCallback, useEffect, useState } from 'react'
import { KeyRound, Loader2, LogOut, ShieldCheck, Trash2 } from 'lucide-react'
import { useAdmin } from '../../context/AdminContext'
import { useToast } from '../../components/common/Toast'
import { ConfirmDialog } from '../../components/common/Modal'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'

export default function AdminSecurity() {
  const { session, logout } = useAdmin()
  const { push } = useToast()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [sessions, setSessions] = useState([])
  const [confirmRevoke, setConfirmRevoke] = useState(false)

  const loadSessions = useCallback(async () => {
    try {
      const response = await api.sessions()
      setSessions(response.data)
    } catch (error) {
      push(error.message, 'error')
    }
  }, [push])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    if (!form.currentPassword) next.currentPassword = 'Enter your current password.'
    if (form.newPassword.length < 8) next.newPassword = 'Use at least 8 characters.'
    else if (!/[a-zA-Z]/.test(form.newPassword) || !/[0-9]/.test(form.newPassword)) {
      next.newPassword = 'Include a letter and a number.'
    }
    if (form.newPassword !== form.confirmPassword) next.confirmPassword = 'The passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      await api.changePassword(form.currentPassword, form.newPassword)
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      push('Password changed. Other sessions were signed out.', 'success')
      loadSessions()
    } catch (error) {
      setErrors(error.fields || {})
      push(error.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const revokeOthers = async () => {
    try {
      const response = await api.revokeOtherSessions()
      push(`${response.data.revoked} other session(s) revoked.`, 'success')
      setConfirmRevoke(false)
      loadSessions()
    } catch (error) {
      push(error.message, 'error')
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">SECURITY</span>
          <h1 className="admin-title">Account security</h1>
        </div>
        <span className="chip chip--accent">{session?.role?.toUpperCase() || 'ADMIN'}</span>
      </div>

      <AdminBanner />

      <div className="admin-grid" style={{ marginTop: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        <form className="panel" style={{ padding: 22, display: 'grid', gap: 14 }} onSubmit={submit} noValidate>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <KeyRound size={16} color="var(--accent)" aria-hidden="true" />
            <h2 style={{ fontSize: '1rem' }}>Change password</h2>
          </div>

          {[
            { key: 'currentPassword', label: 'Current password', auto: 'current-password' },
            { key: 'newPassword', label: 'New password', auto: 'new-password' },
            { key: 'confirmPassword', label: 'Confirm new password', auto: 'new-password' },
          ].map((field) => (
            <div className="field" key={field.key}>
              <label htmlFor={`pw-${field.key}`}>{field.label}</label>
              <input
                id={`pw-${field.key}`}
                className="input"
                type="password"
                autoComplete={field.auto}
                value={form[field.key]}
                onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                aria-invalid={Boolean(errors[field.key])}
              />
              {errors[field.key] && <span className="field-error">{errors[field.key]}</span>}
            </div>
          ))}

          <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
            {busy ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
            {busy ? 'Saving…' : 'Update password'}
          </button>
          <p className="mono" style={{ textTransform: 'none' }}>
            Minimum 8 characters with a letter and a number. All other sessions are
            signed out when the password changes.
          </p>
        </form>

        <div className="panel" style={{ padding: 22, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={16} color="var(--accent)" aria-hidden="true" />
            <h2 style={{ fontSize: '1rem' }}>Active sessions</h2>
          </div>

          {sessions.length === 0 && <p className="muted" style={{ fontSize: '0.84rem' }}>No sessions recorded.</p>}

          <div style={{ display: 'grid', gap: 8 }}>
            {sessions.map((item) => (
              <div key={item.id} className="admin-row-card" style={{ padding: 12 }}>
                <div style={{ display: 'grid', gap: 2 }}>
                  <span style={{ fontSize: '0.82rem' }}>
                    {item.current ? 'This device' : item.ip || 'Unknown IP'}
                  </span>
                  <span className="mono" style={{ fontSize: 8 }}>
                    {new Date(item.createdAt).toLocaleString()} → {new Date(item.expiresAt).toLocaleString()}
                  </span>
                </div>
                {item.current && <span className="chip chip--accent">current</span>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--sm" onClick={() => setConfirmRevoke(true)} disabled={sessions.length < 2}>
              <Trash2 size={12} aria-hidden="true" />
              Revoke other sessions
            </button>
            <button type="button" className="btn btn--sm btn--danger" onClick={logout}>
              <LogOut size={12} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmRevoke}
        title="Sign out other sessions?"
        message="Every other browser holding a session for this account will be signed out immediately. This device stays signed in."
        confirmLabel="Revoke sessions"
        onCancel={() => setConfirmRevoke(false)}
        onConfirm={revokeOthers}
      />
    </div>
  )
}
