import site from '../data/site.js'
import { money, hasPrice } from '../lib/format.js'
import { conditionLabel } from '../lib/labels.js'
import SectionHead from './SectionHead.jsx'

/* Section 04 — everything already sold. Sold pieces are never deleted: they
   stay here for good, so the page shows what the rack has actually carried. */
export default function Archive({ pieces, onOpenPiece }) {
  const sold = pieces || []

  return (
    <section className="archive" id="archive" aria-labelledby="archiveTitle">
      <div className="wrap">
        <SectionHead
          num={site.archive.num}
          eyebrow={site.archive.eyebrow}
          title={sold.length ? `${sold.length} sold` : site.archive.title}
          note={site.archive.text}
          id="archiveTitle"
        />

        {sold.length ? (
          <ul className="arch" data-reveal>
            {sold.map((piece) => (
              <li key={piece.slug}>
                <button
                  className="arch__item"
                  type="button"
                  onClick={() => onOpenPiece(piece.slug)}
                >
                  <img src={piece.images.front || ''} alt={`${piece.name} — sold`} />
                  <span className="arch__name">{piece.short_name || piece.name}</span>
                  <span className="arch__meta">
                    {[conditionLabel(piece.condition), hasPrice(piece) ? money(piece) : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
