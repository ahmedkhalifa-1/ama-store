import site from '../data/site.js'
import { hasPrice, money } from '../lib/format.js'
import { garmentLabel } from '../lib/labels.js'
import { ArrowRightIcon } from './Icons.jsx'
import SectionHead from './SectionHead.jsx'

/* Section 02 — the same pieces as a list, for reading rather than dragging.
   It answers the same search and filters as the rail. */
export default function DropRows({ pieces, total, filtering, onOpenPiece, emptyLine, indexOf, onClearFilters }) {
  return (
    <section className="drop" id="drop" aria-labelledby="dropTitle">
      <div className="wrap">
        <SectionHead
          num={site.drop.num}
          eyebrow={site.drop.eyebrow}
          title={site.drop.title}
          note={site.drop.note}
          id="dropTitle"
        />

        {filtering ? (
          <p className="drop__filtered">
            <span>
              {pieces.length} / {total}
            </span>
            <button type="button" onClick={onClearFilters}>
              {site.search.clear}
            </button>
          </p>
        ) : null}

        <ul className="rows">
          {pieces.map((piece, i) => (
            <li
              className="row"
              key={piece.slug}
              data-reveal
              style={{ transitionDelay: `${Math.min(i, 8) * 45}ms` }}
            >
              <button className="row__btn" type="button" onClick={() => onOpenPiece(piece.slug)}>
                <span className="row__idx">{indexOf(piece)}</span>
                <span
                  className="row__shot"
                  aria-hidden="true"
                  style={{
                    backgroundImage: piece.images.front ? `url("${piece.images.front}")` : 'none'
                  }}
                />
                <span className="row__name">{piece.name}</span>
                <span className="row__fabric">
                  {[
                    garmentLabel(piece.garment_type),
                    piece.attributes.fabric,
                    piece.size_label ? `size ${piece.size_label}` : ''
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <span className={`row__price${piece.status === 'sold' ? ' is-sold' : ''}`}>
                  {piece.status === 'sold'
                    ? 'Sold'
                    : piece.status === 'reserved'
                      ? 'Reserved'
                      : hasPrice(piece)
                        ? money(piece)
                        : site.pricePlaceholder}
                </span>
                <span className="row__go">
                  View <ArrowRightIcon />
                </span>
              </button>
            </li>
          ))}
          {pieces.length === 0 ? (
            <li className="rows__empty">{filtering ? site.search.none : emptyLine}</li>
          ) : null}
        </ul>
      </div>
    </section>
  )
}
