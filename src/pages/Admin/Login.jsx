import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Loader2, Lock, ServerCrash, ShieldAlert } from 'lucide-react'
import { useAdmin } from '../../context/AdminContext'
import Seo from '../../components/common/Seo'

const META = [
  ['System', 'IBSAM® Control Studio'],
  ['Auth', 'Server session · HttpOnly cookie'],
  ['Storage', 'MongoDB Atlas / local'],
]

export default function Login() {
  const { login, pending, isAuthenticated, apiReachable } = useAdmin()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  if (isAuthenticated) return <Navigate to="/admin/dashboard" replace />

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const next = {}
    if (!email.trim()) next.email = 'Enter the admin email.'
    if (!password) next.password = 'Enter the admin password.'
    setFieldErrors(next)
    if (Object.keys(next).length) return
    const result = await login(email, password)
    if (result.ok) navigate('/admin/dashboard', { replace: true })
    else {
      setError(result.error)
      setFieldErrors(result.fields || {})
    }
  }

  return (
    <div className="login-v2">
      <Seo title="Control studio — sign in" path="/login" noindex />

      <aside className="login-v2__brand">
        <div className="login-v2__brand-top">
          <Link to="/" className="login-v2__back">
            <ArrowLeft size={13} aria-hidden="true" />
            Back to portfolio
          </Link>
          <span className="mono">AUTH / 01</span>
        </div>

        <div className="login-v2__display">
          <span className="login-v2__wordmark">IBSAM</span>
          <span className="login-v2__studio">Control Studio</span>
          <span className="login-v2__rule" aria-hidden="true" />
          <p>
            The publishing surface behind the portfolio: projects, skills, timeline, media, CV and
            site settings — stored in MongoDB and live on the site immediately.
          </p>
        </div>

        <dl className="login-v2__meta">
          {META.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="login-v2__grid" aria-hidden="true" />
        <div className="login-v2__glow" aria-hidden="true" />
      </aside>

      <main className="login-v2__panel">
        <div className="login-v2__form-wrap">
          <div className="login-v2__form-head">
            <Lock size={14} color="var(--accent)" aria-hidden="true" />
            <span className="mono">Restricted access</span>
            <span className="chip chip--accent">Server verified</span>
          </div>

          <h1 className="login-v2__title">
            Sign in to the <em className="accent">studio</em>.
          </h1>
          <p className="login-v2__lede">
            Your password is verified by the API against a bcrypt hash. The session is an HttpOnly
            cookie and no credential is shipped in this bundle.
          </p>

          {!apiReachable && (
            <p className="field-error login-v2__error" role="alert">
              <ServerCrash size={14} aria-hidden="true" />
              The API is not reachable. Start it with{' '}
              <code style={{ fontSize: '0.78em' }}>cd backend &amp;&amp; npm run dev</code>.
            </p>
          )}

          <form className="admin-form login-v2__form" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="admin-email">Admin email</label>
              <input
                id="admin-email"
                className="input"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setFieldErrors((current) => ({ ...current, email: undefined }))
                }}
                autoComplete="username"
                placeholder="you@domain.com"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <div className="login-v2__password">
                <input
                  id="admin-password"
                  className="input"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setFieldErrors((current) => ({ ...current, password: undefined }))
                  }}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(fieldErrors.password)}
                  style={{ paddingRight: 46 }}
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="login-v2__reveal"
                >
                  {show ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            {error && (
              <p className="field-error login-v2__error" role="alert">
                <ShieldAlert size={14} aria-hidden="true" />
                {error}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={pending}>
              {pending ? <Loader2 size={14} className="spin" aria-hidden="true" /> : null}
              {pending ? 'Verifying…' : 'Enter the studio'}
              {!pending && <ArrowUpRight size={14} aria-hidden="true" />}
            </button>
          </form>

          <div className="login-v2__note">
            <span className="mono">First run?</span>
            <p>
              Create the administrator on the server with{' '}
              <span className="mono">cd backend &amp;&amp; npm run create-admin</span>. That command
              hashes the password with bcrypt and stores only the hash — it is never written to the
              source tree.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
