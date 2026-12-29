import Marquee from './Marquee.jsx'
import { hasPrice, money } from '../lib/format.js'
import { ArrowRightIcon } from './Icons.jsx'

/* The dark moment: one piece, lit, straight on the ink, with the red ribbon
   crossing the bottom of the band. The light behind it is a radial glow, not
   a panel, so nothing white sits behind the coat. */
export default function Feature({ pieces = [], onOpen }) {
  const primary = pieces[0]
  if (!primary) return null

  return (
    <section className="feature" aria-labelledby="featureTitle">
      <div className="wrap feature__in">
        <div className="feature__copy">
          <h2 className="feature__title" id="featureTitle">
            Picked
            <br />
            by hand.
          </h2>
        </div>

        <button
          className="feature__piece"
          type="button"
          onClick={() => onOpen(primary.slug)}
          aria-label={`Open ${primary.name}`}
        >
          <span
            className="feature__shot"
            style={{
              backgroundImage: primary.images.front ? `url("${primary.images.front}")` : 'none'
            }}
          />
          <span className="feature__meta">
            <span className="feature__name">{primary.short_name || primary.name}</span>
            <span className="feature__price">
              {hasPrice(primary) ? money(primary) : 'Price on request'}
            </span>
            <span className="feature__go">
              See the piece <ArrowRightIcon />
            </span>
          </span>
        </button>
      </div>

      <Marquee ink />
    </section>
  )
}
