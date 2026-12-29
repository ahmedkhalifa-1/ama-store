import site from '../data/site.js'
import { hasPrice, money } from '../lib/format.js'
import { garmentName } from '../lib/labels.js'
import SectionHead from './SectionHead.jsx'

/* Every piece on the rack, as cards.

   No fixed count and no fixed row: the grid takes as many pieces as the
   database holds, so anything added from the dashboard lands here as well as
   on the rail and in the list. */
export default function PieceGrid({ pieces, onOpenPiece }) {
  if (!pieces.length) return null

  return (
    <section className="grid" id="every-piece" aria-labelledby="gridTitle">
      <div className="wrap">
        <SectionHead
          num={site.grid.num}
          eyebrow={site.grid.eyebrow}
          title={site.grid.title}
          note={site.search.count(pieces.length)}
          id="gridTitle"
        />

        <ul className="cards">
          {pieces.map((piece, i) => (
            <li key={piece.slug} data-reveal style={{ transitionDelay: `${Math.min(i, 10) * 40}ms` }}>
              <button className="card" type="button" onClick={() => onOpenPiece(piece.slug)}>
                <span
                  className="card__shot"
                  style={{
                    backgroundImage: piece.images.front ? `url("${piece.images.front}")` : 'none'
                  }}
                />
                <span className="card__name">{piece.short_name || piece.name}</span>
                <span className="card__meta">
                  {[
                    garmentName(piece.garment_type),
                    piece.status === 'sold'
                      ? 'Sold'
                      : hasPrice(piece)
                        ? money(piece)
                        : site.pricePlaceholder
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
