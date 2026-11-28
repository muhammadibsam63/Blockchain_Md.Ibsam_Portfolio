import { Award, ExternalLink } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { useAssetUrl } from '../../hooks/useAsset'
import { formatDate } from '../../utils/format'

function CertificateCard({ certificate }) {
  const { url } = useAssetUrl(certificate.image)
  const isPdf = (certificate.image || '').toLowerCase().endsWith('.pdf')

  return (
    <article className="cert-card">
      <div className="cert-card__media">
        {url && !isPdf ? (
          <img src={url} alt={`${certificate.name} certificate`} loading="lazy" />
        ) : (
          <div style={{ display: 'grid', placeItems: 'center', height: '100%', gap: 10 }}>
            <Award size={26} color="var(--steel)" aria-hidden="true" />
            <span className="mono">{isPdf ? 'PDF CERTIFICATE' : 'NO IMAGE UPLOADED'}</span>
          </div>
        )}
      </div>
      <div className="cert-card__body">
        <h2 style={{ fontSize: '1.1rem' }}>{certificate.name}</h2>
        <span className="mono">{certificate.issuer}</span>
        {certificate.issueDate && (
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Issued {formatDate(certificate.issueDate)}
          </span>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
          {certificate.credentialUrl && (
            <a
              className="link-arrow"
              href={certificate.credentialUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              Credential
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
          {url && isPdf && (
            <a className="link-arrow" href={url} target="_blank" rel="noreferrer noopener">
              Open PDF
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Certifications() {
  const { certifications } = usePortfolio()

  return (
    <div>
      <Seo
        title="Certifications"
        description="Certificate gallery for Muhammad Ibsam, populated only with real, supplied credentials."
        path="/certifications"
      />

      <PageHead
        eyebrow="CREDENTIALS / 05"
        title="Certificates, only when they exist."
        lede="A gallery built to hold real certificates with issuer, date and a credential link. No issuer, date or badge is invented to make this page look fuller."
        meta={`${certifications.length} VERIFIED ENTRIES`}
        crumbs={[{ label: 'Certifications' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          {certifications.length === 0 ? (
            <div className="empty-state">
              <Award size={24} color="var(--steel)" aria-hidden="true" />
              <h2>No certificates have been supplied yet.</h2>
              <p className="muted" style={{ maxWidth: '52ch' }}>
                When a real certificate is added — with its issuing organisation and date — it appears
                here as a card with a credential link or document. Until then, this space stays
                honest.
              </p>
              <MagneticButton to="/projects" variant="ghost">
                See the project archive
              </MagneticButton>
            </div>
          ) : (
            <div className="cert-grid">
              {certifications.map((certificate) => (
                <CertificateCard key={certificate.id} certificate={certificate} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
