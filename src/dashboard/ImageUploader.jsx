import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { useAssetUrl } from '../hooks/useAsset'
import {
  deleteAsset,
  saveImage,
  savePdf,
  validateImageFile,
  validatePdfFile,
} from '../services/indexedDBService'
import api from '../services/api'
import { usePortfolio } from '../context/PortfolioContext'
import { formatBytes } from '../utils/format'

/**
 * Uploads to the media API (Cloudinary or local disk) when the backend is
 * reachable, and falls back to IndexedDB so the editor keeps working offline.
 * Returns either a public URL or an `idb:<id>` reference.
 */
export default function ImageUploader({ value, onChange, allowPdf = false, label = 'Image', folder = 'general' }) {
  const inputRef = useRef(null)
  const { isServer } = usePortfolio()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [meta, setMeta] = useState(null)
  const { url } = useAssetUrl(value)
  const isPdf = (value || '').toLowerCase().includes('.pdf') || meta?.type === 'application/pdf'

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')

    const check = file.type === 'application/pdf' ? validatePdfFile(file) : validateImageFile(file)
    if (!check.ok) {
      setError(check.error)
      event.target.value = ''
      return
    }
    if (file.type === 'application/pdf' && !allowPdf) {
      setError('This field accepts images only.')
      event.target.value = ''
      return
    }

    setBusy(true)
    try {
      if (isServer) {
        const response = await api.media.upload(file, { folder, alt: label })
        const asset = response.data
        setMeta({ name: asset.originalName, size: asset.bytes, type: asset.mime })
        onChange(asset.url)
      } else {
        const asset = file.type === 'application/pdf' ? await savePdf(file) : await saveImage(file)
        setMeta({ name: asset.name, size: asset.size, type: asset.type })
        onChange(`idb:${asset.id}`)
      }
    } catch (err) {
      setError(err.message || 'The file could not be uploaded.')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  const clear = async () => {
    if (value?.startsWith('idb:')) {
      try {
        await deleteAsset(value.slice(4))
      } catch {
        /* orphaned blob is harmless */
      }
    }
    setMeta(null)
    onChange('')
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <span className="field-label">{label}</span>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div className="upload-preview">
          {url && !isPdf ? (
            <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span className="mono" style={{ fontSize: 8 }}>
              {url ? 'PDF STORED' : 'NO FILE'}
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gap: 8, minWidth: 200 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {busy ? (
                <Loader2 size={12} className="spin" aria-hidden="true" />
              ) : (
                <ImagePlus size={12} aria-hidden="true" />
              )}
              {busy ? 'Uploading…' : value ? 'Replace' : 'Choose file'}
            </button>
            {value && (
              <button type="button" className="btn btn--sm btn--danger" onClick={clear}>
                <Trash2 size={12} aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
          <span className="mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
            {value
              ? value.startsWith('idb:')
                ? 'Stored in IndexedDB (offline)'
                : value
              : 'JPG, PNG, WebP · max 5 MB'}
          </span>
          {meta && (
            <span className="mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
              {meta.name} · {formatBytes(meta.size)}
            </span>
          )}
          {error && <span className="field-error">{error}</span>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={allowPdf ? 'image/*,application/pdf' : 'image/png,image/jpeg,image/webp,image/avif,image/gif'}
        onChange={handleFile}
        style={{ display: 'none' }}
        aria-label={`${label} file`}
      />
      <span className="mono" style={{ fontSize: 8.5, letterSpacing: '0.06em', textTransform: 'none' }}>
        {isServer
          ? 'Uploaded through the API and stored in the media library.'
          : 'API offline — files are kept in this browser only.'}
      </span>
    </div>
  )
}
