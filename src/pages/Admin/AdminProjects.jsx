import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ExternalLink, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import Modal, { ConfirmDialog } from '../../components/common/Modal'
import AdminBanner from '../../dashboard/AdminBanner'
import ImageUploader from '../../dashboard/ImageUploader'
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../../data/projects'
import { splitTags, slugify, uniqueId } from '../../utils/format'

const ACCENTS = ['grid', 'arch', 'contract', 'precision', 'sculpture', 'nodes']

const emptyProject = (order) => ({
  id: '',
  slug: '',
  title: '',
  subtitle: '',
  category: 'Other',
  status: 'Reference',
  summary: '',
  overview: '',
  liveUrl: '',
  githubUrl: '',
  date: '',
  ownership: 'Published reference',
  technologies: [],
  features: [],
  architecture: '',
  reflection: '',
  gallery: [],
  featured: false,
  order,
  accent: 'grid',
})

export default function AdminProjects() {
  const { projects, addItem, updateItem, removeItem, moveItem } = usePortfolio()
  const { push } = useToast()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return [...projects]
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      .filter((project) => {
        if (category !== 'All' && project.category !== category) return false
        if (!needle) return true
        return `${project.title} ${project.category} ${project.status} ${(project.technologies || []).join(' ')}`
          .toLowerCase()
          .includes(needle)
      })
  }, [projects, query, category])

  const openCreate = () => {
    setForm(emptyProject(projects.length + 1))
    setErrors({})
  }

  const openEdit = (project) => {
    setForm({ ...project, technologies: project.technologies || [], features: project.features || [] })
    setErrors({})
  }

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const save = async (event) => {
    event.preventDefault()
    const next = {}
    if (!form.title?.trim()) next.title = 'A title is required.'
    if (!form.summary?.trim()) next.summary = 'A summary is required.'
    if (!form.overview?.trim()) next.overview = 'The overview is used as the case-study introduction.'
    if (form.liveUrl && !/^https?:\/\//i.test(form.liveUrl)) next.liveUrl = 'Must start with http:// or https://'
    if (form.githubUrl && !/^https?:\/\//i.test(form.githubUrl)) next.githubUrl = 'Must start with http:// or https://'

    const slug = slugify(form.slug || form.title)
    if (!slug) next.slug = 'A slug is required.'
    else if (projects.some((project) => project.slug === slug && project.id !== form.id)) {
      next.slug = 'Another project already uses this slug.'
    }
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const payload = {
      ...form,
      slug,
      order: Number(form.order) || projects.length + 1,
      technologies: splitTags(form.technologies || []),
      features: splitTags(form.features || []),
      gallery: (form.gallery || []).filter((entry) => entry.ref),
    }

    const result = form.id
      ? await updateItem('projects', form.id, payload)
      : await addItem('projects', payload)
    setBusy(false)
    if (result?.ok === false) {
      push(result.error || 'The project could not be saved.', 'error')
      return
    }
    push(`Project ${form.id ? 'updated' : 'created'}.`, 'success')
    setForm(null)
  }

  const duplicate = async (project) => {
    const { id, createdAt, updatedAt, ...rest } = project
    const result = await addItem('projects', {
      ...rest,
      title: `${project.title} (copy)`,
      slug: '',
      order: projects.length + 1,
      featured: false,
      status: 'Reference',
    })
    if (result?.ok === false) {
      push(result.error || 'The project could not be duplicated.', 'error')
      return
    }
    push('Project duplicated as a new draft.', 'success')
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const result = await removeItem('projects', deleteTarget.id)
    if (result?.ok === false) {
      push(result.error || 'The project could not be deleted.', 'error')
      setDeleteTarget(null)
      return
    }
    push('Project deleted.', 'success')
    setDeleteTarget(null)
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">ARCHIVE</span>
          <h1 className="admin-title">Projects</h1>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
          <Plus size={13} aria-hidden="true" />
          New project
        </button>
      </div>

      <AdminBanner />

      <div className="admin-toolbar" style={{ marginTop: 18 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 1 }}>
          <div className="search-field" style={{ maxWidth: 320 }}>
            <Search size={14} aria-hidden="true" />
            <label className="sr-only" htmlFor="admin-project-search">
              Search projects
            </label>
            <input
              id="admin-project-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects"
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
          <select
            className="select-field"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter projects by category"
          >
            {['All', ...PROJECT_CATEGORIES].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <span className="mono">
          {filtered.length} / {projects.length} PROJECTS
        </span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Live</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 26 }}>
                  <p className="muted">No projects match that filter.</p>
                </td>
              </tr>
            )}
            {filtered.map((project) => (
              <tr key={project.id}>
                <td className="mono">{project.order}</td>
                <td>
                  <div style={{ display: 'grid', gap: 2 }}>
                    <strong style={{ fontWeight: 500 }}>{project.title}</strong>
                    <span className="mono" style={{ textTransform: 'none' }}>
                      /projects/{project.slug}
                    </span>
                  </div>
                </td>
                <td>{project.category}</td>
                <td>
                  <span className="chip">{project.status}</span>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => updateItem('projects', project.id, { featured: !project.featured })}
                    aria-pressed={Boolean(project.featured)}
                  >
                    {project.featured ? 'Featured' : 'Set featured'}
                  </button>
                </td>
                <td>
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="icon-btn"
                      aria-label={`Open live site for ${project.title}`}
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>
                  <div className="admin-actions">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="icon-btn"
                      aria-label={`View ${project.title}`}
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => duplicate(project)}
                      aria-label={`Duplicate ${project.title}`}
                    >
                      <Copy size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => {
                        moveItem('projects', project.id, -1)
                      }}
                      aria-label={`Move ${project.title} earlier`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => {
                        moveItem('projects', project.id, 1)
                      }}
                      aria-label={`Move ${project.title} later`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(project)}
                      aria-label={`Edit ${project.title}`}
                    >
                      <Pencil size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.title}`}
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
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit project' : 'New project'}
        description="Fields left empty are hidden on the public case study. Never fill them with guesses."
        footer={
          <>
            <button type="button" className="btn" onClick={() => setForm(null)} disabled={busy}>
              Cancel
            </button>
            <button type="submit" form="admin-project-form" className="btn btn--primary" disabled={busy}>
              {busy ? <Loader2 size={13} aria-hidden="true" /> : null}
              {form?.id ? 'Save project' : 'Create project'}
            </button>
          </>
        }
      >
        {form && (
          <form id="admin-project-form" className="admin-form" onSubmit={save} noValidate>
            <div className="admin-form__grid">
              <div className="field">
                <label htmlFor="project-title">Title *</label>
                <input
                  id="project-title"
                  className="input"
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title && <span className="field-error">{errors.title}</span>}
              </div>
              <div className="field">
                <label htmlFor="project-slug">Slug</label>
                <input
                  id="project-slug"
                  className="input"
                  value={form.slug}
                  placeholder="auto from title"
                  onChange={(event) => update('slug', event.target.value)}
                  aria-invalid={Boolean(errors.slug)}
                />
                {errors.slug ? (
                  <span className="field-error">{errors.slug}</span>
                ) : (
                  <span className="mono" style={{ textTransform: 'none' }}>
                    /projects/{slugify(form.slug || form.title) || '…'}
                  </span>
                )}
              </div>
              <div className="field">
                <label htmlFor="project-category">Category</label>
                <select
                  id="project-category"
                  className="select"
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                >
                  {PROJECT_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="project-status">Status</label>
                <select
                  id="project-status"
                  className="select"
                  value={form.status}
                  onChange={(event) => update('status', event.target.value)}
                >
                  {PROJECT_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="project-subtitle">Subtitle</label>
                <input
                  id="project-subtitle"
                  className="input"
                  value={form.subtitle || ''}
                  onChange={(event) => update('subtitle', event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="project-ownership">Ownership label</label>
                <input
                  id="project-ownership"
                  className="input"
                  value={form.ownership || ''}
                  onChange={(event) => update('ownership', event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="project-live">Live URL</label>
                <input
                  id="project-live"
                  className="input"
                  value={form.liveUrl || ''}
                  onChange={(event) => update('liveUrl', event.target.value)}
                  aria-invalid={Boolean(errors.liveUrl)}
                />
                {errors.liveUrl && <span className="field-error">{errors.liveUrl}</span>}
              </div>
              <div className="field">
                <label htmlFor="project-github">GitHub URL</label>
                <input
                  id="project-github"
                  className="input"
                  value={form.githubUrl || ''}
                  onChange={(event) => update('githubUrl', event.target.value)}
                  placeholder="Only if a real repository exists"
                  aria-invalid={Boolean(errors.githubUrl)}
                />
                {errors.githubUrl && <span className="field-error">{errors.githubUrl}</span>}
              </div>
              <div className="field">
                <label htmlFor="project-date">Verified date</label>
                <input
                  id="project-date"
                  className="input"
                  type="date"
                  value={form.date || ''}
                  onChange={(event) => update('date', event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="project-order">Display order</label>
                <input
                  id="project-order"
                  className="input"
                  type="number"
                  value={form.order ?? 1}
                  onChange={(event) => update('order', event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="project-accent">Visual accent</label>
                <select
                  id="project-accent"
                  className="select"
                  value={form.accent || 'grid'}
                  onChange={(event) => update('accent', event.target.value)}
                >
                  {ACCENTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="switch">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(event) => update('featured', event.target.checked)}
              />
              <span className="switch__track" aria-hidden="true" />
              Feature this project
            </label>

            <div className="field">
              <label htmlFor="project-summary">Summary *</label>
              <textarea
                id="project-summary"
                className="textarea"
                rows={3}
                value={form.summary}
                onChange={(event) => update('summary', event.target.value)}
                aria-invalid={Boolean(errors.summary)}
              />
              {errors.summary && <span className="field-error">{errors.summary}</span>}
            </div>

            <div className="field">
              <label htmlFor="project-overview">Overview *</label>
              <textarea
                id="project-overview"
                className="textarea"
                rows={5}
                value={form.overview}
                onChange={(event) => update('overview', event.target.value)}
                aria-invalid={Boolean(errors.overview)}
              />
              {errors.overview && <span className="field-error">{errors.overview}</span>}
            </div>

            <div className="field">
              <label htmlFor="project-technologies">Technologies</label>
              <input
                id="project-technologies"
                className="input"
                value={
                  Array.isArray(form.technologies)
                    ? form.technologies.join(', ')
                    : form.technologies || ''
                }
                onChange={(event) => update('technologies', event.target.value)}
                placeholder="Solidity, React, Ethers.js"
              />
              <span className="mono" style={{ textTransform: 'none' }}>
                Only add technologies you can verify for this build.
              </span>
            </div>

            <div className="field">
              <label htmlFor="project-features">Features</label>
              <textarea
                id="project-features"
                className="textarea"
                rows={4}
                value={Array.isArray(form.features) ? form.features.join(', ') : form.features || ''}
                onChange={(event) => update('features', event.target.value)}
                placeholder="Comma separated"
              />
            </div>

            <div className="field">
              <label htmlFor="project-architecture">Architecture / workflow</label>
              <textarea
                id="project-architecture"
                className="textarea"
                rows={4}
                value={form.architecture || ''}
                onChange={(event) => update('architecture', event.target.value)}
                placeholder="Leave empty unless the architecture is known"
              />
            </div>

            <div className="field">
              <label htmlFor="project-reflection">Project reflection</label>
              <textarea
                id="project-reflection"
                className="textarea"
                rows={4}
                value={form.reflection || ''}
                onChange={(event) => update('reflection', event.target.value)}
                placeholder="Real learning, challenges, improvements"
              />
            </div>

            <div className="panel" style={{ padding: 16, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                <span className="field-label">Gallery</span>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() =>
                    update('gallery', [...(form.gallery || []), { label: '', ref: '' }])
                  }
                >
                  <Plus size={12} aria-hidden="true" />
                  Add image
                </button>
              </div>
              {(form.gallery || []).length === 0 && (
                <p className="muted" style={{ fontSize: '0.82rem' }}>
                  No screenshots uploaded. Public pages will show labelled illustrative previews
                  instead of claiming a screenshot.
                </p>
              )}
              {(form.gallery || []).map((entry, index) => (
                <div
                  key={index}
                  style={{
                    display: 'grid',
                    gap: 10,
                    padding: 12,
                    border: '1px solid var(--line)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                    <div className="field" style={{ flex: 1 }}>
                      <label htmlFor={`gallery-label-${index}`}>Label</label>
                      <input
                        id={`gallery-label-${index}`}
                        className="input"
                        value={entry.label || ''}
                        onChange={(event) => {
                          const next = [...form.gallery]
                          next[index] = { ...entry, label: event.target.value }
                          update('gallery', next)
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() =>
                        update(
                          'gallery',
                          form.gallery.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      aria-label={`Remove gallery image ${index + 1}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <ImageUploader
                    value={entry.ref || ''}
                    label={`Image ${index + 1}`}
                    onChange={(value) => {
                      const next = [...form.gallery]
                      next[index] = { ...entry, ref: value }
                      update('gallery', next)
                    }}
                  />
                </div>
              ))}
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        message={`“${deleteTarget?.title || ''}” will be deleted from the published archive immediately. Download a backup first if you may need it again.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
