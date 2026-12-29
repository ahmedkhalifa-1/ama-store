import site from '../data/site.js'

/* The strip between the wordmark and the rail: short lines, one place in
   site.js. Two identical rows slide left forever, so the loop has no seam. */
export default function Marquee({ ink = false }) {
  const lines = site.marquee.lines || []
  if (!lines.length) return null

  const row = (key) => (
    <div className="marquee__row" key={key} aria-hidden={key === 'b' ? 'true' : undefined}>
      {lines.map((line, i) => (
        <span className="marquee__item" key={`${key}-${i}`}>
          {line}
          <i className="marquee__dot" aria-hidden="true" />
        </span>
      ))}
    </div>
  )

  return (
    <div className={`marquee${ink ? ' marquee--ink' : ''}`}>
      <div className="marquee__track">
        {row('a')}
        {row('b')}
      </div>
    </div>
  )
}
