import { useState } from 'react'
import { Save } from 'lucide-react'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import AdminBanner from '../../dashboard/AdminBanner'
import ImageUploader from '../../dashboard/ImageUploader'
import { siteConfig } from '../../config/siteConfig'

export default function AdminProfile() {
  const { profile, updateProfile } = usePortfolio()
  const { push } = useToast()
  const [form, setForm] = useState({ ...profile })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const save = async (event) => {
    event.preventDefault()
    const next = {}
    if (!form.name?.trim()) next.name = 'A name is required.'
    if (!form.email?.trim()) next.email = 'An email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.title?.trim()) next.title = 'A professional title is required.'
    setErrors(next)
    if (Object.keys(next).length) return
    const result = await updateProfile(form)
    if (result?.ok === false) {
      push(result.error || 'The profile could not be saved.', 'error')
      return
    }
    push(result?.mode === 'server' ? 'Profile published.' : 'Profile updated in this browser.', 'success')
  }

  const fields = [
    { key: 'name', label: 'Full name' },
    { key: 'brand', label: 'Brand' },
    { key: 'title', label: 'Professional title' },
    { key: 'role', label: 'Role line' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'phone', label: 'Phone' },
    { key: 'whatsapp', label: 'WhatsApp URL', type: 'url' },
    { key: 'location', label: 'Location' },
  ]

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <span className="mono">IDENTITY</span>
          <h1 className="admin-title">Profile</h1>
        </div>
        <span className="mono">PUBLIC CONTENT</span>
      </div>

      <AdminBanner />

      <form onSubmit={save} className="admin-form" style={{ marginTop: 20 }} noValidate>
        <div className="panel" style={{ padding: 22, display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1rem' }}>Identity block</h2>
          <div className="admin-form__grid">
            {fields.map((field) => (
              <div className="field" key={field.key}>
                <label htmlFor={`profile-${field.key}`}>{field.label}</label>
                <input
                  id={`profile-${field.key}`}
                  className="input"
                  type={field.type === 'email' ? 'email' : 'text'}
                  value={form[field.key] || ''}
                  onChange={update(field.key)}
                  aria-invalid={Boolean(errors[field.key])}
                />
                {errors[field.key] && <span className="field-error">{errors[field.key]}</span>}
              </div>
            ))}
          </div>

          <div className="field">
            <label htmlFor="profile-shortbio">Short bio</label>
            <textarea
              id="profile-shortbio"
              className="textarea"
              rows={3}
              value={form.shortBio || ''}
              onChange={update('shortBio')}
            />
          </div>

          <div className="field">
            <label htmlFor="profile-intro">Hero introduction</label>
            <textarea
              id="profile-intro"
              className="textarea"
              rows={3}
              value={form.intro || ''}
              onChange={update('intro')}
            />
          </div>
        </div>

        <div className="panel" style={{ padding: 22, display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1rem' }}>Narrative</h2>
          <div className="field">
            <label htmlFor="profile-journey">Developer journey</label>
            <textarea
              id="profile-journey"
              className="textarea"
              rows={6}
              value={form.journey || ''}
              onChange={update('journey')}
            />
            <span className="mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
              Write only what is true. This appears on the About page and homepage preview.
            </span>
          </div>
          <div className="field">
            <label htmlFor="profile-interests">Interests</label>
            <textarea
              id="profile-interests"
              className="textarea"
              rows={3}
              value={form.interests || ''}
              onChange={update('interests')}
            />
          </div>
          <div className="field">
            <label htmlFor="profile-goals">Career objectives</label>
            <textarea
              id="profile-goals"
              className="textarea"
              rows={3}
              value={form.goals || ''}
              onChange={update('goals')}
            />
          </div>
        </div>

        <div className="panel" style={{ padding: 22, display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1rem' }}>Portrait</h2>
          <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.7 }}>
            The original photograph is served from{' '}
            <span className="mono">public/images/ibsam-profile.jpg</span>. Uploading here publishes a
            new file to the media library and uses it everywhere the portrait appears; the original
            file stays untouched in the repository.
          </p>
          <ImageUploader
            value={form.photo || ''}
            onChange={(value) => setForm((current) => ({ ...current, photo: value }))}
            label="Profile photograph"
          />
          <div className="field">
            <label htmlFor="profile-photo-path">Or reference a public path</label>
            <input
              id="profile-photo-path"
              className="input"
              value={form.photo || ''}
              onChange={update('photo')}
              placeholder="/images/ibsam-profile.jpg"
            />
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={Boolean(form.available)}
              onChange={(event) =>
                setForm((current) => ({ ...current, available: event.target.checked }))
              }
            />
            <span className="switch__track" aria-hidden="true" />
            Show availability label (only if true)
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn--primary">
            <Save size={14} aria-hidden="true" />
            Save profile
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setForm({ ...profile })
              setErrors({})
              push('Form reset to stored values.', 'info')
            }}
          >
            Reset form
          </button>
          <a className="btn btn--ghost" href={`mailto:${siteConfig.email}`}>
            Test email link
          </a>
        </div>
      </form>
    </div>
  )
}
