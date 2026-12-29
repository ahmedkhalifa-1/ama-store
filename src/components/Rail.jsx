import { useRail } from '../hooks/useRail.js'
import { tagText } from '../lib/format.js'
import site from '../data/site.js'

/* One curved metal rail. Each piece hangs from its own hook and swings when
   the rail is dragged.

   Front and back are stacked in the same frame: while the rail moves you see
   the front, and as soon as it comes to rest the piece turns over to its
   back. On a mouse, resting the pointer on a piece turns that one over. */
export default function Rail({ pieces, onOpenPiece }) {
  const { scrollRef, trackRef, svgRef, baseRef, hiRef, shadeRef, pieceEls, wasDrag } =
    useRail(pieces.length)

  return (
    <div className="hangwrap">
      <div className="hangscroll" ref={scrollRef}>
        <div className="hangtrack" ref={trackRef}>
          <svg className="rail" ref={svgRef} aria-hidden="true">
            <path className="rail__shade" ref={shadeRef} d="" />
            <path className="rail__base" ref={baseRef} d="" />
            <path className="rail__hi" ref={hiRef} d="" />
          </svg>
          <div className="hang">
            {pieces.map((piece, i) => {
              const sold = piece.status === 'sold'
              const held = piece.status === 'reserved'
              const front = piece.images.front
              return (
                <button
                  key={piece.slug}
                  type="button"
                  className={`piece${sold ? ' is-sold' : ''}`}
                  ref={(el) => {
                    pieceEls.current[i] = el
                  }}
                  aria-label={`Open ${piece.name}`}
                  onClick={() => {
                    if (wasDrag()) return
                    onOpenPiece(piece.slug)
                  }}
                >
                  {/* One photo, the front, painted as a background and
                      multiplied with the page colour: the piece swings with a
                      CSS transform, which traps mix-blend-mode inside its own
                      layer and would leave the photo's white box showing. */}
                  <span className="piece__shots">
                    <span
                      className="piece__img"
                      role="img"
                      aria-label={`${piece.name} on a hanger`}
                      style={{ backgroundImage: front ? `url("${front}")` : 'none' }}
                    />
                  </span>
                  <span className="tagwrap">
                    <span className="thread" />
                    <span className={`tag${sold ? ' is-sold' : ''}`}>
                      {sold ? 'Sold' : held ? 'Held' : tagText(piece, site.pricePlaceholder)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div className="railhint" aria-hidden="true">
        <span />
      </div>
    </div>
  )
}
