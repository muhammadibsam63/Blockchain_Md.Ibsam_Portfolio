import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, ExternalLink, FileText, Printer } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import ProfilePhoto from '../../components/common/ProfilePhoto'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { useToast } from '../../components/common/Toast'
import { createAssetUrl } from '../../services/indexedDBService'
import { siteConfig } from '../../config/siteConfig'
import { formatDate } from '../../utils/format'

export default function Resume() {
  const { profile, skills, projects, education, certifications, experience, settings } = usePortfolio()
  const [cvUrl, setCvUrl] = useState(null)
  const [cvError, setCvError] = useState('')
  const { push } = useToast()

  // Typeset A4 PDF generated from this exact page. Used until a newer file is
  // uploaded through the admin CV manager, which then takes priority.
  const bundledCv = '/cv/Muhammad-Ibsam-Resume.pdf'
  const downloadHref = settings.cvUrl || cvUrl || bundledCv
  const downloadName =
    settings.cvUrl || cvUrl ? settings.cvName || siteConfig.resumeFileName : 'Muhammad-Ibsam-Resume.pdf'

  useEffect(() => {
    let active = true
    let createdAt = null
    // A CV uploaded through the API is a public URL; an offline upload is a blob.
    if (!settings.cvAssetId || settings.cvUrl) {
      setCvUrl(null)
      return undefined
    }
    createAssetUrl(settings.cvAssetId)
      .then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url)
          return
        }
        createdAt = url
        setCvUrl(url)
        setCvError(url ? '' : 'The stored CV could not be read from this browser.')
      })
      .catch(() => {
        if (active) setCvError('The stored CV could not be read from this browser.')
      })
    return () => {
      active = false
      if (createdAt) URL.revokeObjectURL(createdAt)
    }
  }, [settings.cvAssetId])

  const groupedSkills = useMemo(() => {
    const map = new Map()
    skills.forEach((skill) => {
      if (!map.has(skill.category)) map.set(skill.category, [])
      map.get(skill.category).push(skill.name)
    })
    return Array.from(map.entries())
  }, [skills])

  const topProjects = useMemo(
    () => [...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)).slice(0, 4),
    [projects],
  )

  return (
    <div className="resume-page">
      <Seo
        title="Resume"
        description="Print-ready resume for Muhammad Ibsam, blockchain and Web3 engineer. Download the PDF when a CV file has been supplied."
        path="/resume"
      />

      <PageHead
        eyebrow="CURRICULUM / 07"
        title="The short, verifiable version."
        lede="This page is generated from the same content as the rest of the portfolio. Print it, or download the uploaded CV when one is available."
        meta={`${topProjects.length} PROJECTS · ${skills.length} TOOLS`}
        crumbs={[{ label: 'Resume' }]}
      >
        <div className="resume-actions no-print">
          <a className="btn btn--primary" href={downloadHref} download={downloadName}>
            <Download size={14} aria-hidden="true" />
            Download CV (PDF)
          </a>
          <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
            <Printer size={14} aria-hidden="true" />
            Print / save as PDF
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() =>
              push(
                cvUrl
                  ? 'The uploaded CV is the file being downloaded.'
                  : 'Downloading the typeset PDF generated from this page. Upload a CV in the studio to replace it.',
                'info',
              )
            }
          >
            <FileText size={14} aria-hidden="true" />
            CV source
          </button>
        </div>
        {cvError && (
          <p className="field-error no-print" role="alert">
            {cvError}
          </p>
        )}
      </PageHead>

      <section className="section section--tight">
        <div className="shell">
          <article className="resume-sheet">
            <header className="resume-head">
              <div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    color: '#555555',
                  }}
                >
                  IBSAM® / RESUME
                </span>
                <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1, marginTop: 8 }}>
                  {profile.name}
                </h1>
                <p style={{ marginTop: 8, fontSize: '0.92rem', color: '#1a1a1a' }}>{profile.title}</p>
                <p style={{ marginTop: 4, fontSize: '0.85rem', color: '#555555' }}>
                  {siteConfig.email} · {siteConfig.phoneIntl} · {siteConfig.location}
                </p>
                <p style={{ marginTop: 4, fontSize: '0.82rem', color: '#555555' }}>
                  <a href={siteConfig.socials.github}>GitHub</a> ·{' '}
                  <a href={siteConfig.socials.linkedin}>LinkedIn</a>
                </p>
              </div>
              <div className="resume-photo">
                <ProfilePhoto showLabel={false} />
              </div>
            </header>

            <section className="resume-section print-block">
              <h2>Summary</h2>
              <p>{profile.shortBio}</p>
              <p style={{ marginTop: 8 }}>{profile.intro}</p>
            </section>

            <section className="resume-section print-block">
              <h2>Technical skills</h2>
              <div style={{ display: 'grid', gap: 8 }}>
                {groupedSkills.map(([group, items]) => (
                  <p key={group}>
                    <strong style={{ color: '#0a0a0a' }}>{group}: </strong>
                    {items.join(', ')}
                  </p>
                ))}
              </div>
            </section>

            {experience.length > 0 && (
              <section className="resume-section print-block">
                <h2>Learning &amp; practice</h2>
                <div style={{ display: 'grid', gap: 12 }}>
                  {experience.map((entry) => (
                    <div key={entry.id}>
                      <p style={{ color: '#0a0a0a', fontWeight: 600 }}>
                        {entry.position} — {entry.organization}
                        <span style={{ fontWeight: 400, color: '#555555' }}> · {entry.period}</span>
                      </p>
                      <p style={{ marginTop: 2 }}>{entry.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="resume-section print-block">
              <h2>Selected projects</h2>
              <div style={{ display: 'grid', gap: 10 }}>
                {topProjects.map((project) => (
                  <div key={project.id}>
                    <p style={{ color: '#0a0a0a', fontWeight: 600 }}>
                      {project.title}
                      <span style={{ fontWeight: 400, color: '#555555' }}> · {project.category}</span>
                    </p>
                    <p style={{ marginTop: 2 }}>{project.summary}</p>
                    {project.liveUrl && (
                      <p style={{ fontSize: '0.8rem', color: '#555555', wordBreak: 'break-all' }}>
                        {project.liveUrl}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="resume-section print-block">
              <h2>Education</h2>
              {education.length === 0 ? (
                <p>No academic entries have been supplied for this resume.</p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {education.map((entry) => (
                    <div key={entry.id}>
                      <p style={{ color: '#0a0a0a', fontWeight: 600 }}>
                        {entry.program} — {entry.institution}
                      </p>
                      <p>
                        {entry.qualification}
                        {entry.startDate &&
                          ` · ${formatDate(entry.startDate)} — ${formatDate(entry.endDate) || 'Present'}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {certifications.length > 0 && (
              <section className="resume-section print-block">
                <h2>Certifications</h2>
                <div style={{ display: 'grid', gap: 6 }}>
                  {certifications.map((certificate) => (
                    <p key={certificate.id}>
                      {certificate.name} — {certificate.issuer}
                      {certificate.issueDate ? ` (${formatDate(certificate.issueDate)})` : ''}
                    </p>
                  ))}
                </div>
              </section>
            )}

            <section className="resume-section print-block">
              <h2>Contact</h2>
              <p>
                {siteConfig.email} · {siteConfig.phoneIntl}
              </p>
              <p style={{ marginTop: 4 }}>
                <a href={siteConfig.socials.github}>GitHub</a> ·{' '}
                <a href={siteConfig.socials.linkedin}>LinkedIn</a> ·{' '}
                <a href={siteConfig.socials.instagram}>Instagram</a>
              </p>
            </section>
          </article>

          <div
            className="no-print"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 16,
              marginTop: 24,
            }}
          >
            <span className="mono">
              PRINT-READY · A4 {cvUrl ? '· UPLOADED CV AVAILABLE' : '· TYPESET PDF INCLUDED'}
            </span>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/projects" className="link-arrow">
                Project archive
                <ExternalLink size={12} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="link-arrow">
                Contact
                <ExternalLink size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="no-print" style={{ marginTop: 32 }}>
            <MagneticButton to="/contact" variant="ghost">
              Discuss an opportunity
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  )
}
