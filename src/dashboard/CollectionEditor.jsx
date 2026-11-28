import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { useToast } from '../components/common/Toast'
import Modal, { ConfirmDialog } from '../components/common/Modal'
import ImageUploader from './ImageUploader'
import AdminBanner from './AdminBanner'
import { splitTags } from '../utils/format'

/**
 * Schema-driven editor shared by skills, experience, education and certifications.
 * CRUD is written straight to the portfolio context (localStorage).
 */
export default function CollectionEditor({
  collection,
  title,
  subtitle,
  description,
  itemNoun,
  fields,
  columns,
  makeEmpty,
  searchKeys,
}) {
  const portfolio = usePortfolio()
  const items = portfolio[collection] || []
  const { addItem, updateItem, removeItem, moveItem } = portfolio
  const { push } = useToast()

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return items
    return items.filter((item) =>
      (searchKeys || Object.keys(item))
        .map((key) => String(item[key] ?? ''))
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [items, query, searchKeys])

  const openCreate = () => {
    setForm(makeEmpty())
    setErrors({})
    setEditing({ mode: 'create' })
  }

  const openEdit = (item) => {
    setForm({ ...item })
    setErrors({})
    setEditing({ mode: 'edit', id: item.id })
  }

  const close = () => {
    setEditing(null)
    setErrors({})
  }

  const update = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const save = async (event) => {
    event.preventDefault()
    const next = {}
    fields.forEach((field) => {
      if (field.required && !String(form[field.name] ?? '').trim()) {
        next[field.name] = `${field.label} is required.`
      }
      if (field.type === 'url' && form[field.name] && !/^https?:\/\//i.test(form[field.name])) {
        next[field.name] = 'URLs must start with http:// or https://'
      }
      if (field.type === 'email' && form[field.name] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form[field.name])) {
        next[field.name] = 'Enter a valid email address.'
      }
    })
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const normalised = { ...form }
    fields.forEach((field) => {
      if (field.type === 'tags') normalised[field.name] = splitTags(normalised[field.name] || [])
      if (field.type === 'lines') {
        const value = normalised[field.name]
        normalised[field.name] = Array.isArray(value)
          ? value
          : String(value || '')
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
      }
    })

    const result =
      editing.mode === 'create'
        ? await addItem(collection, normalised)
        : await updateItem(collection, editing.id, normalised)
    setBusy(false)
    if (result?.ok === false) {
      push(result.error || `${itemNoun} could not be saved.`, 'error')
      return
    }
    push(
      `${itemNoun} ${editing.mode === 'create' ? 'added' : 'updated'}${
        result?.mode === 'server' ? '.' : ' in this browser.'
      }`,
      'success',
    )
    close()
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const result = await removeItem(collection, deleteTarget.id)
    if (result?.ok === false) {
      push(result.error || `${itemNoun} could not be deleted.`, 'error')
      setDeleteTarget(null)
      return
    }
    push(`${itemNoun} removed.`, 'success')
    setDeleteTarget(null)
  }

  const renderField = (field) => {
    const value = form[field.name]
    const id = `field-${collection}-${field.name}`
    if (field.type === 'switch') {
      return (
        <label className="switch" key={field.name} style={{ marginTop: 10 }}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => update(field.name, event.target.checked)}
          />
          <span className="switch__track" aria-hidden="true" />
          {field.label}
        </label>
      )
    }
    if (field.type === 'image') {
      return (
        <div key={field.name}>
          <ImageUploader
            value={value || ''}
            onChange={(next) => update(field.name, next)}
            allowPdf={field.allowPdf}
            label={field.label}
          />
        </div>
      )
    }
    const isWide = field.type === 'textarea' || field.type === 'lines' || field.type === 'tags'
    return (
      <div className="field" key={field.name} style={isWide ? { gridColumn: '1 / -1' } : undefined}>
        <label htmlFor={id}>
          {field.label}
          {field.required ? ' *' : ''}
        </label>
        {field.type === 'textarea' || field.type === 'lines' ? (
          <textarea
            id={id}
            className="textarea"
            rows={field.rows || (field.type === 'lines' ? 4 : 5)}
            value={Array.isArray(value) ? value.join('\n') : value || ''}
            onChange={(event) => update(field.name, event.target.value)}
            placeholder={field.placeholder}
            aria-invalid={Boolean(errors[field.name])}
          />
        ) : field.type === 'select' ? (
          <select
            id={id}
            className="select"
            value={value || ''}
            onChange={(event) => update(field.name, event.target.value)}
          >
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            className="input"
            type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
            value={Array.isArray(value) ? value.join(', ') : value || ''}
            onChange={(event) => update(field.name, event.target.value)}
            placeholder={field.placeholder}
            aria-invalid={Boolean(errors[field.name])}
          />
        )}
        {field.hint && !errors[field.name] && (
          <span className="mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
            {field.hint}
          </span>
        )}
        {errors[field.name] && <span className="field-error">{errors[field.name]}</span>}
      </div>
    )
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">{subtitle || 'CONTENT'}</span>
          <h1 className="admin-title">{title}</h1>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
          <Plus size={13} aria-hidden="true" />
          Add {itemNoun.toLowerCase()}
        </button>
      </div>

      <AdminBanner />

      <div className="admin-toolbar" style={{ marginTop: 18 }}>
        <div className="search-field" style={{ maxWidth: 360 }}>
          <Search size={14} aria-hidden="true" />
          <label className="sr-only" htmlFor={`search-${collection}`}>
            Search {title}
          </label>
          <input
            id={`search-${collection}`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${title.toLowerCase()}`}
          />
          {query && (
            <button
              type="button"
              className="search-field__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
        <span className="mono">
          {filtered.length} / {items.length} {itemNoun.toLowerCase()}s
        </span>
      </div>

      {description && (
        <p className="muted" style={{ fontSize: '0.84rem', marginBottom: 14, maxWidth: '74ch', lineHeight: 1.7 }}>
          {description}
        </p>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1}>
                  <div style={{ padding: '26px 8px', textAlign: 'center' }}>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>
                      {items.length === 0
                        ? `No ${itemNoun.toLowerCase()} entries yet. Add the first one when you have real information.`
                        : 'No entries match that search.'}
                    </p>
                  </div>
                </td>
              </tr>
            )}
            {filtered.map((item) => (
              <tr key={item.id}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render ? column.render(item) : String(item[column.key] ?? '—') || '—'}
                  </td>
                ))}
                <td>
                  <div className="admin-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => moveItem(collection, item.id, -1)}
                      aria-label={`Move ${item.title || item.name || item.position || itemNoun} up`}
                    >
                      <ArrowUp size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => moveItem(collection, item.id, 1)}
                      aria-label={`Move ${item.title || item.name || item.position || itemNoun} down`}
                    >
                      <ArrowDown size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.title || item.name || item.position || itemNoun}`}
                    >
                      <Pencil size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.title || item.name || item.position || itemNoun}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={close}
        title={editing?.mode === 'create' ? `Add ${itemNoun.toLowerCase()}` : `Edit ${itemNoun.toLowerCase()}`}
        description="Published to the site immediately. Validation errors are shown inline."
        footer={
          <>
            <button type="button" className="btn" onClick={close} disabled={busy}>
              Cancel
            </button>
            <button type="submit" form={`form-${collection}`} className="btn btn--primary" disabled={busy}>
              {busy ? <Loader2 size={13} aria-hidden="true" /> : null}
              {editing?.mode === 'create' ? 'Create entry' : 'Save changes'}
            </button>
          </>
        }
      >
        <form className="admin-form__grid" id={`form-${collection}`} onSubmit={save} noValidate>
          {fields.map(renderField)}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${itemNoun.toLowerCase()}?`}
        message={`This removes “${
          deleteTarget?.name || deleteTarget?.title || deleteTarget?.position || 'this entry'
        }” from the published content. Restore it from a backup if you need it again.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
