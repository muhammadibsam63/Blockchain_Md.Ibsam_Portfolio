import { useRef, useState } from 'react'
import { AlertTriangle, Check, Database, Download, FileJson, Loader2, RotateCcw, Upload } from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'

export default function AdminBackup() {
  const { exportData, refresh } = usePortfolio()
  const { push } = useToast()
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [plan, setPlan] = useState(null)
  const [content, setContent] = useState(null)
  const [fileName, setFileName] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const download = async () => {
    setBusy(true)
    const response = await exportData()
    setBusy(false)
    if (response.ok) push('Backup downloaded.', 'success')
    else push('Export failed.', 'error')
  }

  const pick = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setPlan(null)
    setResult(null)
    setConfirmation('')
    setFileName(file.name)

    let parsed
    try {
      parsed = JSON.parse(await file.text())
    } catch {
      setError('That file is not valid JSON.')
      return
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError('The backup must be a JSON object.')
      return
    }

    const payload = parsed.content && typeof parsed.content === 'object' ? parsed.content : parsed
    setContent(payload)
    setBusy(true)
    try {
      const validation = await api.backup.validate(payload)
      setPlan(validation.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const restore = async () => {
    if (confirmation !== 'RESTORE' || !content) return
    setBusy(true)
    setError('')
    try {
      const response = await api.backup.restore(content)
      setResult(response.data)
      setPlan(null)
      setContent(null)
      setConfirmation('')
      await refresh()
      push('Backup restored.', 'success')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">SYSTEM</span>
          <h1 className="admin-title">Backup &amp; restore</h1>
        </div>
        <span className={`admin-status ${content ? 'is-warn' : 'is-online'}`}>
          {content ? 'RESTORE PENDING' : 'READY'}
        </span>
      </div>

      <AdminBanner />

      <div className="panel" style={{ padding: 22, marginTop: 18, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Download size={16} color="var(--accent)" aria-hidden="true" />
          <h2 style={{ fontSize: '1rem' }}>Export</h2>
        </div>
        <p className="muted" style={{ fontSize: '0.84rem', lineHeight: 1.7, maxWidth: '72ch' }}>
          Downloads every CMS collection as JSON: projects, skills, experience, education,
          certifications, profile, settings and media metadata. Admin accounts and sessions are never
          included. Media <em>files</em> are not embedded — only their URLs and metadata, so keep the
          original files as well.
        </p>
        <button type="button" className="btn btn--primary" style={{ justifySelf: 'start' }} onClick={download} disabled={busy}>
          <Download size={14} aria-hidden="true" />
          Download backup
        </button>
      </div>

      <div className="panel" style={{ padding: 22, marginTop: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Upload size={16} color="var(--accent)" aria-hidden="true" />
          <h2 style={{ fontSize: '1rem' }}>Restore</h2>
        </div>
        <p className="muted" style={{ fontSize: '0.84rem', lineHeight: 1.7, maxWidth: '72ch' }}>
          Choose a backup file to see exactly what would change. Nothing is written until you type
          RESTORE and confirm. Every document in the affected collections is replaced.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => inputRef.current?.click()} disabled={busy}>
            <FileJson size={14} aria-hidden="true" />
            Choose backup file
          </button>
          {fileName && <span className="mono" style={{ alignSelf: 'center' }}>{fileName}</span>}
        </div>

        <input ref={inputRef} type="file" accept="application/json,.json" onChange={pick} style={{ display: 'none' }} aria-label="Choose backup file" />

        {error && <p className="field-error" role="alert">{error}</p>}

        {plan && (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Collection</th>
                    <th>Current</th>
                    <th>Incoming</th>
                    <th>Mode</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.plan.map((row) => (
                    <tr key={row.collection}>
                      <td>{row.collection}</td>
                      <td className="mono">{row.existing}</td>
                      <td className="mono">{row.incoming}</td>
                      <td>
                        <span className="chip">{row.mode}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="field-error" role="note">
              <AlertTriangle size={13} aria-hidden="true" /> {plan.warning}
            </p>

            <div className="field" style={{ maxWidth: 300 }}>
              <label htmlFor="restore-confirm">Type RESTORE to confirm</label>
              <input
                id="restore-confirm"
                className="input"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value.toUpperCase())}
                placeholder="RESTORE"
              />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={restore}
                disabled={confirmation !== 'RESTORE' || busy}
              >
                {busy ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <RotateCcw size={14} aria-hidden="true" />}
                Restore now
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setPlan(null)
                  setContent(null)
                  setFileName('')
                  setConfirmation('')
                }}
              >
                Cancel
              </button>
            </div>
          </>
        )}

        {result && (
          <div className="panel" style={{ padding: 16, display: 'grid', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent)' }}>
              <Check size={14} aria-hidden="true" /> Restore completed
            </span>
            <ul className="admin-list">
              {result.applied.map((row) => (
                <li key={row.collection}>
                  {row.collection}: {row.restored} document(s)
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mono" style={{ marginTop: 18, lineHeight: 1.9 }}>
        <Database size={11} aria-hidden="true" /> ADMIN ACCOUNTS AND SESSIONS CANNOT BE IMPORTED
      </p>
    </div>
  )
}
