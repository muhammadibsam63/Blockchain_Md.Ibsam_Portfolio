import { useCallback, useEffect, useRef, useState } from 'react'
import { Copy, Loader2, Search, Trash2, Upload, X } from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import { ConfirmDialog } from '../../components/common/Modal'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'
import { formatBytes } from '../../utils/format'

const FOLDERS = ['general', 'projects', 'profile', 'cv', 'certifications']

export default function AdminMedia() {
  const { isServer } = usePortfolio()
  const { push } = useToast()
  const inputRef = useRef(null)
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ total: 0, totalBytes: 0 })
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const [folder, setFolder] = useState('projects')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.media.list({ search: query, kind })
      setItems(response.data)
      setMeta({ total: response.meta.total, totalBytes: response.meta.totalBytes })
      setError('')
    } catch (err) {
      setError(err.message)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [query, kind])

  useEffect(() => {
    load()
  }, [load])

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await api.media.upload(file, { folder })
      push('File uploaded.', 'success')
      await load()
    } catch (err) {
      setError(err.message)
      push(err.message, 'error')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url)
      push('URL copied.', 'success')
    } catch {
      push('Clipboard is blocked in this browser.', 'error')
    }
  }

  const remove = async () => {
    if (!deleteTarget) return
    try {
      await api.media.remove(deleteTarget.id)
      push('File deleted.', 'success')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      push(err.message, 'error')
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">ASSETS</span>
          <h1 className="admin-title">Media library</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select className="select-field" value={folder} onChange={(event) => setFolder(event.target.value)} aria-label="Upload folder">
            {FOLDERS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 size={13} className="spin" aria-hidden="true" /> : <Upload size={13} aria-hidden="true" />}
            {uploading ? 'Uploading…' : 'Upload file'}
          </button>
        </div>
      </div>

      <AdminBanner />

      <div className="admin-toolbar" style={{ marginTop: 18 }}>
        <div className="search-field" style={{ maxWidth: 340 }}>
          <Search size={14} aria-hidden="true" />
          <label className="sr-only" htmlFor="media-search">
            Search media
          </label>
          <input
            id="media-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by file name or alt text"
          />
          {query && (
            <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
        <select className="select-field" value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Filter by kind">
          <option value="">All types</option>
          <option value="image">Images</option>
          <option value="document">Documents</option>
        </select>
        <span className="mono">
          {meta.total} FILES · {formatBytes(meta.totalBytes)}
        </span>
      </div>

      {error && <p className="field-error">{error}</p>}

      {loading ? (
        <p className="muted" style={{ padding: 24 }}>Loading media…</p>
      ) : items.length === 0 ? (
        <div className="empty-state" style={{ padding: 40 }}>
          <span className="eyebrow">NO FILES</span>
          <h3>Nothing in the library yet.</h3>
          <p className="lede" style={{ maxWidth: '46ch' }}>
            Upload project screenshots, a profile photo or a certificate. Files are validated by type
            and saved to the configured storage.
          </p>
        </div>
      ) : (
        <div className="media-grid">
          {items.map((asset) => (
            <figure key={asset.id} className="media-card">
              <div className="media-card__preview">
                {asset.kind === 'document' ? (
                  <span className="mono">{asset.mime === 'application/pdf' ? 'PDF' : 'FILE'}</span>
                ) : (
                  <img src={asset.url} alt={asset.alt || asset.originalName} loading="lazy" />
                )}
              </div>
              <figcaption style={{ display: 'grid', gap: 4 }}>
                <span style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>{asset.originalName}</span>
                <span className="mono" style={{ fontSize: 8 }}>
                  {formatBytes(asset.bytes)} · {asset.folder}
                </span>
              </figcaption>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="icon-btn" onClick={() => copy(asset.url)} aria-label={`Copy URL for ${asset.originalName}`}>
                  <Copy size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => setDeleteTarget(asset)}
                  aria-label={`Delete ${asset.originalName}`}
                >
                  <Trash2 size={12} aria-hidden="true" />
                </button>
              </div>
            </figure>
          ))}
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*,application/pdf" onChange={upload} style={{ display: 'none' }} aria-label="Upload media file" />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this file?"
        message={`“${deleteTarget?.originalName || ''}” will be deleted from storage. Any page still referencing its URL will show a missing image.`}
        confirmLabel="Delete file"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />

      {!isServer && (
        <p className="field-error" style={{ marginTop: 14 }}>
          The API is offline, so the media library is unavailable. Start the backend to upload files.
        </p>
      )}
    </div>
  )
}
