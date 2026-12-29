import site from '../data/site.js'

/* Section 03 — the label, in its own band. */
export default function Label() {
  return (
    <section className="label" id="label" aria-labelledby="labelTitle">
      <div className="wrap label__in">
        <div className="label__side" data-reveal>
          <p className="sec-meta">
            <span className="sec-num">{site.label.num}</span>
            <span className="eyebrow">{site.label.eyebrow}</span>
          </p>
          <img className="label__mark" src="/img/logo-mark.png" alt="" aria-hidden="true" />
        </div>
        <div className="label__main">
          <h2 className="label__statement" id="labelTitle" data-reveal>
            {site.label.statement}
          </h2>
          <ul className="principles" data-reveal>
            {site.label.principles.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
