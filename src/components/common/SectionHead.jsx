export default function SectionHead({ index, eyebrow, title, aside, id }) {
  return (
    <header className="section-head">
      <div>
        <div className="eyebrow" style={{ marginBottom: 18 }}>
          {eyebrow}
        </div>
        <h2 className="section-head__title" id={id} data-reveal-heading>
          {title}
        </h2>
      </div>
      <div className="section-head__aside">
        {index && <span className="section-head__index">{index}</span>}
        {typeof aside === 'string' ? <p className="lede">{aside}</p> : aside}
      </div>
    </header>
  )
}
