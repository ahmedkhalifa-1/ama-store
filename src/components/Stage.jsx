import { useRef } from 'react'
import Rail from './Rail.jsx'
import Tabs from './Tabs.jsx'
import { FilterChips } from './FilterRow.jsx'
import site from '../data/site.js'
import { useParallax } from '../hooks/useParallax.js'

/* Section 01 — the rack.

   The tabs, whatever filters are on, and the rail with the pieces hanging
   from it. The rail drifts a little as the section crosses the screen, which
   is the only motion on this band; the pieces do the rest. */
export default function Stage({
  pieces,
  total,
  filtering,
  category,
  onCategory,
  filters,
  options,
  onFilters,
  onClearFilters,
  onOpenPiece,
  emptyLine,
  status
}) {
  const railRef = useRef(null)
  useParallax(railRef, 18)

  const showRail = pieces.length > 0
  const empty = filtering ? site.search.none : emptyLine

  return (
    <section className="stage" id="rack" aria-labelledby="rackTitle">
      <div className="rack__head wrap">
        <p className="sec-meta">
          <span className="sec-num">{site.rack.num}</span>
          <span className="eyebrow">{site.rack.eyebrow}</span>
        </p>
        <p className="rack__count">
          {filtering ? `${pieces.length} / ${total}` : site.search.count(pieces.length)}
        </p>
      </div>

      <h2 className="sr-only" id="rackTitle">
        The rack
      </h2>

      <Tabs categories={site.categories} active={category} onChange={onCategory} />

      <FilterChips
        filters={filters}
        options={options}
        onChange={onFilters}
        onClear={onClearFilters}
      />

      <div className="rack__rail" ref={railRef}>
        {showRail ? <Rail pieces={pieces} onOpenPiece={onOpenPiece} /> : null}

        {!showRail ? (
          <div className="rack__empty">
            <p className="railnote">
              {status === 'loading' ? 'Loading the drop…' : empty}
            </p>
            {filtering && status !== 'loading' ? (
              <button className="btn btn--line" type="button" onClick={onClearFilters}>
                {site.search.clear}
              </button>
            ) : null}
          </div>
        ) : null}


      </div>

      {site.rack.fine ? <p className="stage__fine">{site.rack.fine}</p> : null}
    </section>
  )
}
