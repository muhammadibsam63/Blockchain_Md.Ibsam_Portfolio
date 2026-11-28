import { useRef, useState } from 'react'
import { Download, FileText, Loader2, Printer, Trash2, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import AdminBanner from '../../dashboard/AdminBanner'
import { deleteAsset, savePdf, validatePdfFile } from '../../services/indexedDBService'
import api from '../../services/api'
import { formatBytes } from '../../utils/format'
import { siteConfig } from '../../config/siteConfig'

export default function AdminCV() {
  const { settings, updateSettings, isServer, refresh } = usePortfolio()
  const { push } = useToast()
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [size, setSize] = useState(null)

  const storedUrl = settings.cvUrl || (settings.cvAssetId?.startsWith('idb:') ? 'indexeddb' : '')

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const check = validatePdfFile(file)
    if (!check.ok) {
      setError(check.error)
      event.target.value = ''
      return
    }
    setBusy(true)
    setError('')
    try {
      if (isServer) {
        // Server upload: stores the PDF and publishes the URL in site settings.
        await api.resume.upload(file)
        setSize(file.size)
        await refresh({ silent: true })
        push('Resume published. The Download CV button now serves this file.', 'success')
      } else {
        if (settings.cvAssetId) await deleteAsset(settings.cvAssetId).catch(() => {})
        const asset = await savePdf(file)
        setSize(asset.size)
        await updateSettings({ cvAssetId: `idb:${asset.id}`, cvName: asset.name, cvUrl: '' })
        push('CV stored in this browser (API offline).', 'success')
      }
    } catch (err) {
      setError(err.message || 'The CV could not be uploaded.')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  const remove = async () => {
    setError('')
    try {
      if (isServer) {
        await api.resume.remove()
        await refresh({ silent: true })
      } else {
        if (settings.cvAssetId) await deleteAsset(settings.cvAssetId).catch(() => {})
        await updateSettings({ cvAssetId: '', cvName: '', cvUrl: '' })
      }
      setSize(null)
      push('Resume removed. The bundled CV is served again.', 'success')
    } catch (err) {
      setError(err.message || 'The resume could not be removed.')
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">DOCUMENT</span>
          <h1 className="admin-title">CV / Resume</h1>
        </div>
        <Link to="/resume" className="link-arrow">
          View public resume
        </Link>
      </div>

      <AdminBanner />

      <div className="panel" style={{ padding: 22, marginTop: 18, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FileText size={16} color="var(--accent)" aria-hidden="true" />
          <h2 style={{ fontSize: '1rem' }}>Published CV</h2>
        </div>

        {storedUrl ? (
          <div className="admin-row-card">
            <div style={{ display: 'grid', gap: 4 }}>
              <span style={{ fontSize: '0.9rem' }}>{settings.cvName || 'Uploaded CV'}</span>
              <span className="mono">
                {size ? `${formatBytes(size)} · ` : ''}
                {settings.cvUrl ? 'SERVED BY THE API' : 'STORED IN INDEXEDDB'} · PDF
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {settings.cvUrl && (
                <a
                  className="btn btn--sm"
                  href={settings.cvUrl}
                  download={settings.cvName || siteConfig.resumeFileName}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Download size={12} aria-hidden="true" />
                  Download
                </a>
              )}
              <button type="button" className="btn btn--sm btn--danger" onClick={remove}>
                <Trash2 size={12} aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="muted" style={{ fontSize: '0.86rem', lineHeight: 1.7 }}>
            No PDF has been uploaded through the studio. The public resume stays printable and the
            Download CV button serves the CV bundled at{' '}
            <span className="mono">public/cv/Muhammad-Ibsam-Resume.pdf</span>.
          </p>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <Upload size={14} aria-hidden="true" />}
            {busy ? 'Uploading…' : storedUrl ? 'Replace PDF' : 'Upload PDF'}
          </button>
          <Link to="/resume" className="btn btn--ghost">
            <Printer size={14} aria-hidden="true" />
            Print-ready resume
          </Link>
        </div>

        {error && <p className="field-error">{error}</p>}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={upload}
          style={{ display: 'none' }}
          aria-label="Upload CV PDF"
        />
        <span className="mono" style={{ textTransform: 'none' }}>
          PDF only · max 5 MB · stored server-side and published to the public resume page.
        </span>
      </div>
    </div>
  )
}
