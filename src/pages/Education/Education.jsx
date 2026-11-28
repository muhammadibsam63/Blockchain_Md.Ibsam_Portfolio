import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import { usePortfolio } from '../../context/PortfolioContext'
import { formatDate } from '../../utils/format'

export default function Education() {
  const { education } = usePortfolio()

  return (
    <div>
      <Seo
        title="Education"
        description="Academic record for Muhammad Ibsam — populated only with supplied, verifiable entries."
        path="/education"
      />

      <PageHead
        eyebrow="ACADEMIC / 04"
        title="Education, recorded without embellishment."
        lede="Institutions, programmes and dates are entered by the owner. When the record is empty, this page stays empty rather than inventing a qualification."
        meta={`${education.length} ENTRIES`}
        crumbs={[{ label: 'Education' }]}
      />

      <section className="section section--tight">
        <div className="shell">
          {education.length === 0 ? (
            <div className="empty-state">
              <span className="eyebrow">RECORD PENDING</span>
              <h2>No academic entries have been supplied.</h2>
              <p className="muted" style={{ maxWidth: '52ch' }}>
                This is intentional. Qualifications are only listed when the owner has added them
                through the portfolio editor, with an institution, programme and date.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <MagneticButton to="/experience" variant="ghost">
                  Learning timeline
                </MagneticButton>
                <MagneticButton to="/contact">Ask a question</MagneticButton>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 18 }}>
              {education.map((entry) => (
                <article key={entry.id} className="panel" style={{ padding: 'clamp(20px, 3vw, 30px)' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0,1fr) auto',
                      gap: 20,
                      alignItems: 'start',
                    }}
                  >
                    <div style={{ display: 'grid', gap: 8 }}>
                      <span className="mono" style={{ color: 'var(--arctic)' }}>
                        {entry.qualification || 'Qualification'}
                      </span>
                      <h2 style={{ fontSize: 'clamp(1.2rem, 2vw, 1.6rem)' }}>{entry.program}</h2>
                      <span style={{ color: 'rgba(240,244,248,0.7)' }}>{entry.institution}</span>
                      {entry.description && (
                        <p
                          className="muted"
                          style={{ fontSize: '0.9rem', lineHeight: 1.75, marginTop: 6 }}
                        >
                          {entry.description}
                        </p>
                      )}
                    </div>
                    <span className="chip">
                      {[formatDate(entry.startDate), formatDate(entry.endDate) || 'Present']
                        .filter(Boolean)
                        .join(' — ')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
