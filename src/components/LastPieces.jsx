import site from '../data/site.js'

export default function LastPieces() {
  return (
    <section className="last">
      <div className="wrap last__in">
        <p className="eyebrow">{site.lastPieces.eyebrow}</p>
        <p className="last__text" data-reveal>
          {site.lastPieces.text}
        </p>
      </div>
    </section>
  )
}
