import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import ProfilePhoto from '../../components/common/ProfilePhoto'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import { siteConfig } from '../../config/siteConfig'
import { isValidEmail } from '../../utils/format'
import api from '../../services/api'

const INITIAL = { name: '', email: '', subject: '', message: '', company: '' }

export default function Contact() {
  const { profile, isServer } = usePortfolio()
  const { push } = useToast()
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(null)
  const [failure, setFailure] = useState('')

  const whatsappHref = useMemo(() => {
    const text = `Hello Muhammad, I found your portfolio${form.subject ? ` and would like to discuss ${form.subject}` : ''}.`
    return `${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`
  }, [form.subject])

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFailure('')
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Please add your name.'
    if (!form.email.trim()) next.email = 'An email address is required so I can reply.'
    else if (!isValidEmail(form.email)) next.email = 'That email address does not look valid.'
    if (!form.subject.trim()) next.subject = 'Add a short subject.'
    if (!form.message.trim()) next.message = 'Add a message.'
    else if (form.message.trim().length < 12) next.message = 'A little more detail would help (12+ characters).'
    return next
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return

    setSending(true)
    setFailure('')
    try {
      const response = await api.contact.send(form)
      setSent(response.data)
      setForm(INITIAL)
      push('Message received by the studio.', 'success')
    } catch (error) {
      setFailure(
        error.fields
          ? 'Some fields need attention.'
          : error.message || 'The message could not be sent.',
      )
      setErrors(error.fields || {})
    } finally {
      setSending(false)
    }
  }

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        `${form.subject}\n\n${form.message}\n\n— ${form.name} (${form.email})`,
      )
      push('Message copied to clipboard.', 'success')
    } catch {
      push('Clipboard access is blocked in this browser.', 'error')
    }
  }

  return (
    <div>
      <Seo
        title="Contact"
        description="Contact Muhammad Ibsam by email, phone or WhatsApp for blockchain and Web3 engineering work."
        path="/contact"
      />

      <PageHead
        eyebrow="CHANNEL / 08"
        title="Start with the problem, not the pitch."
        lede="Tell me what has to be built and what has to be true when it ships. Messages reach the studio inbox directly, and email and WhatsApp still work."
        meta="REPLIES FROM PAKISTAN (PKT) / MESSAGE INBOX CONNECTED"
        crumbs={[{ label: 'Contact' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          <div className="contact-grid">
            <div>
              <div style={{ maxWidth: 380, marginBottom: 28 }} data-reveal-image>
                <ProfilePhoto label="IB SAM / CONTACT" />
              </div>

              <dl className="contact-list">
                <a className="contact-row" href={`mailto:${siteConfig.email}`}>
                  <Mail size={15} aria-hidden="true" />
                  <dt>Email</dt>
                  <dd>{siteConfig.email}</dd>
                </a>
                <a className="contact-row" href={`tel:${siteConfig.phone}`}>
                  <Phone size={15} aria-hidden="true" />
                  <dt>Phone</dt>
                  <dd>{siteConfig.phoneIntl}</dd>
                </a>
                <a
                  className="contact-row"
                  href={siteConfig.whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <dt>WhatsApp</dt>
                  <dd>Message directly</dd>
                </a>
                <a
                  className="contact-row"
                  href={siteConfig.socials.github}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Github size={15} aria-hidden="true" />
                  <dt>GitHub</dt>
                  <dd>muhammadibsam63</dd>
                </a>
                <a
                  className="contact-row"
                  href={siteConfig.socials.instagram}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Instagram size={15} aria-hidden="true" />
                  <dt>Instagram</dt>
                  <dd>@muhammad_ibsam_09</dd>
                </a>
                <a
                  className="contact-row"
                  href={siteConfig.socials.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Linkedin size={15} aria-hidden="true" />
                  <dt>LinkedIn</dt>
                  <dd>Connect on LinkedIn</dd>
                </a>
              </dl>

              <div className="form-note" style={{ marginTop: 20 }}>
                <strong style={{ color: 'var(--ice)' }}>How this form works:</strong> it validates in
                your browser, then posts to the site API, which stores the message in the studio inbox
                and applies rate limiting. Email notification is only sent when SMTP credentials are
                configured — you will always see the real result here.
              </div>
            </div>

            <div>
              <div className="panel" style={{ padding: 'clamp(20px, 3vw, 32px)' }}>
                <span className="label" style={{ display: 'block', marginBottom: 18 }}>
                  DIRECT MESSAGE
                </span>

                {sent ? (
                  <div style={{ display: 'grid', gap: 14 }}>
                    <p
                      role="status"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: 'var(--accent)',
                        fontSize: '0.95rem',
                      }}
                    >
                      <Check size={16} aria-hidden="true" />
                      Message received.
                    </p>
                    <p className="muted" style={{ fontSize: '0.86rem', lineHeight: 1.75 }}>
                      {sent.note} I reply from Pakistan (PKT), usually within a couple of days. If your
                      matter is urgent, WhatsApp is faster.
                    </p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <a
                        className="btn btn--primary btn--sm"
                        href={siteConfig.whatsapp}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Open WhatsApp
                        <MessageCircle size={13} aria-hidden="true" />
                      </a>
                      <button type="button" className="btn btn--sm" onClick={() => setSent(null)}>
                        Send another message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form className="admin-form" onSubmit={onSubmit} noValidate>
                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor="contact-name">Your name</label>
                        <input
                          id="contact-name"
                          className="input"
                          value={form.name}
                          onChange={update('name')}
                          autoComplete="name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'error-name' : undefined}
                        />
                        {errors.name && (
                          <span className="field-error" id="error-name">
                            {errors.name}
                          </span>
                        )}
                      </div>
                      <div className="field">
                        <label htmlFor="contact-email">Email address</label>
                        <input
                          id="contact-email"
                          className="input"
                          type="email"
                          value={form.email}
                          onChange={update('email')}
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'error-email' : undefined}
                        />
                        {errors.email && (
                          <span className="field-error" id="error-email">
                            {errors.email}
                          </span>
                        )}
                      </div>
                      <div className="field field--full">
                        <label htmlFor="contact-subject">Subject</label>
                        <input
                          id="contact-subject"
                          className="input"
                          value={form.subject}
                          onChange={update('subject')}
                          aria-invalid={Boolean(errors.subject)}
                          aria-describedby={errors.subject ? 'error-subject' : undefined}
                        />
                        {errors.subject && (
                          <span className="field-error" id="error-subject">
                            {errors.subject}
                          </span>
                        )}
                      </div>
                      <div className="field field--full">
                        <label htmlFor="contact-message">Message</label>
                        <textarea
                          id="contact-message"
                          className="textarea"
                          rows={6}
                          value={form.message}
                          onChange={update('message')}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? 'error-message' : undefined}
                        />
                        {errors.message && (
                          <span className="field-error" id="error-message">
                            {errors.message}
                          </span>
                        )}
                      </div>
                      {/* Honeypot: hidden from people, filled by bots. */}
                      <div className="hp-field" aria-hidden="true">
                        <label htmlFor="contact-company">Company</label>
                        <input
                          id="contact-company"
                          tabIndex={-1}
                          autoComplete="off"
                          value={form.company}
                          onChange={update('company')}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                      <button type="submit" className="btn btn--primary" disabled={sending}>
                        {sending ? <Loader2 size={14} className="spin" aria-hidden="true" /> : null}
                        {sending ? 'Sending…' : 'Send message'}
                        {!sending && <ArrowUpRight size={14} aria-hidden="true" />}
                      </button>
                      <button type="button" className="btn btn--ghost" onClick={copyMessage}>
                        <Copy size={13} aria-hidden="true" />
                        Copy message
                      </button>
                      <a
                        className="btn btn--ghost"
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        WhatsApp
                        <MessageCircle size={13} aria-hidden="true" />
                      </a>
                    </div>

                    {failure && (
                      <p className="field-error" role="alert">
                        {failure}
                        {!isServer && (
                          <>
                            {' '}
                            You can still reach me directly at{' '}
                            <a href={`mailto:${siteConfig.email}`} style={{ textDecoration: 'underline' }}>
                              {siteConfig.email}
                            </a>
                            .
                          </>
                        )}
                      </p>
                    )}
                  </form>
                )}
              </div>

              <p className="mono" style={{ marginTop: 16, lineHeight: 1.9 }}>
                {profile.location} · {profile.email}
                <br />
                FOR SECURITY: NEVER SEND PRIVATE KEYS, SEED PHRASES OR WALLET PASSWORDS.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
