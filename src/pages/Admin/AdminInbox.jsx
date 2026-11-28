import { useCallback, useEffect, useState } from 'react'
import { Inbox, Mail, RefreshCw, Trash2 } from 'lucide-react'
import { useToast } from '../../components/common/Toast'
import { ConfirmDialog } from '../../components/common/Modal'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'

export default function AdminInbox() {
  const { push } = useToast()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.contact.messages()
      setMessages(response.data)
      setError('')
    } catch (err) {
      setError(err.message)
      setMessages([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setStatus = async (id, status) => {
    try {
      await api.contact.setStatus(id, status)
      setMessages((current) => current.map((item) => (item.id === id ? { ...item, status } : item)))
    } catch (err) {
      push(err.message, 'error')
    }
  }

  const remove = async () => {
    if (!deleteTarget) return
    try {
      await api.contact.remove(deleteTarget.id)
      setMessages((current) => current.filter((item) => item.id !== deleteTarget.id))
      setDeleteTarget(null)
      setOpen(null)
      push('Message deleted.', 'success')
    } catch (err) {
      push(err.message, 'error')
    }
  }

  const unread = messages.filter((item) => item.status === 'unread').length

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">MESSAGES</span>
          <h1 className="admin-title">Inbox</h1>
        </div>
        <button type="button" className="btn btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={12} aria-hidden="true" />
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      <AdminBanner />

      <p className="mono" style={{ marginTop: 14 }}>
        {messages.length} MESSAGES · {unread} UNREAD
      </p>

      {error && <p className="field-error">{error}</p>}

      {!loading && messages.length === 0 && (
        <div className="empty-state" style={{ padding: 40 }}>
          <Inbox size={20} aria-hidden="true" />
          <h3>No messages yet.</h3>
          <p className="lede" style={{ maxWidth: '44ch' }}>
            Contact form submissions are stored by the API and appear here. Email notification is only
            sent when SMTP credentials are configured.
          </p>
        </div>
      )}

      <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
        {messages.map((message) => (
          <article key={message.id} className={`panel admin-message ${message.status === 'unread' ? 'is-unread' : ''}`}>
            <button
              type="button"
              className="admin-message__head"
              onClick={() => {
                setOpen((current) => (current === message.id ? null : message.id))
                if (message.status === 'unread') setStatus(message.id, 'read')
              }}
              aria-expanded={open === message.id}
            >
              <span style={{ display: 'grid', gap: 2, textAlign: 'left' }}>
                <strong style={{ fontSize: '0.9rem', fontWeight: 500 }}>{message.subject}</strong>
                <span className="mono" style={{ textTransform: 'none' }}>
                  {message.name} · {message.email}
                </span>
              </span>
              <span className="mono" style={{ whiteSpace: 'nowrap' }}>
                {new Date(message.createdAt).toLocaleDateString()}
              </span>
            </button>

            {open === message.id && (
              <div style={{ display: 'grid', gap: 12, paddingTop: 12 }}>
                <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.88rem', lineHeight: 1.75 }}>{message.message}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a className="btn btn--sm" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>
                    <Mail size={12} aria-hidden="true" />
                    Reply
                  </a>
                  <button type="button" className="btn btn--sm" onClick={() => setStatus(message.id, 'archived')}>
                    Archive
                  </button>
                  <button type="button" className="btn btn--sm btn--danger" onClick={() => setDeleteTarget(message)}>
                    <Trash2 size={12} aria-hidden="true" />
                    Delete
                  </button>
                  <span className="mono" style={{ alignSelf: 'center' }}>
                    {message.status.toUpperCase()} · {message.deliveredByEmail ? 'EMAILED' : 'INBOX ONLY'}
                  </span>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this message?"
        message={`“${deleteTarget?.subject || ''}” from ${deleteTarget?.email || ''} will be permanently removed.`}
        confirmLabel="Delete message"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  )
}
