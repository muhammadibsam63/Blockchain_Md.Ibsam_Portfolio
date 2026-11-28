import { useCallback, useEffect, useState } from 'react'
import { ListOrdered, RefreshCw, Search, X } from 'lucide-react'
import AdminBanner from '../../dashboard/AdminBanner'
import api from '../../services/api'

const ENTITIES = ['', 'project', 'skill', 'experience', 'education', 'certification', 'profile', 'settings', 'media', 'resume', 'backup', 'admin']

export default function AdminLogs() {
  const [entries, setEntries] = useState([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState('')
  const [entity, setEntity] = useState('')
  const [limit, setLimit] = useState(80)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.logs({ search: query, entity, limit })
      setEntries(response.data)
      setTotal(response.meta.total)
      setError('')
    } catch (err) {
      setError(err.message)
      setEntries([])
    } finally {
      setLoading(false)
    }
  }, [query, entity, limit])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">AUDIT</span>
          <h1 className="admin-title">Activity logs</h1>
        </div>
        <button type="button" className="btn btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={12} aria-hidden="true" />
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      <AdminBanner />

      <div className="admin-toolbar" style={{ marginTop: 18 }}>
        <div className="search-field" style={{ maxWidth: 320 }}>
          <Search size={14} aria-hidden="true" />
          <label className="sr-only" htmlFor="log-search">
            Search logs
          </label>
          <input id="log-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search action, entity or actor" />
          {query && (
            <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
        <select className="select-field" value={entity} onChange={(event) => setEntity(event.target.value)} aria-label="Filter by entity">
          {ENTITIES.map((item) => (
            <option key={item || 'all'} value={item}>
              {item || 'All entities'}
            </option>
          ))}
        </select>
        <select className="select-field" value={limit} onChange={(event) => setLimit(Number(event.target.value))} aria-label="Rows">
          {[40, 80, 160].map((value) => (
            <option key={value} value={value}>
              {value} rows
            </option>
          ))}
        </select>
        <span className="mono">{total} ENTRIES</span>
      </div>

      {error && <p className="field-error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Summary</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {!loading && entries.length === 0 && (
              <tr>
                <td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 24 }}>
                  No activity recorded yet.
                </td>
              </tr>
            )}
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                  {new Date(entry.createdAt).toLocaleString()}
                </td>
                <td>{entry.actor}</td>
                <td>
                  <span className="chip">{entry.action}</span>
                </td>
                <td>{entry.entity || '—'}</td>
                <td style={{ fontSize: '0.82rem' }}>{entry.summary || '—'}</td>
                <td className="mono">{entry.ip || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mono" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <ListOrdered size={11} aria-hidden="true" /> NEWEST FIRST · LOGS ARE APPEND-ONLY FROM THE API
      </p>
    </div>
  )
}
