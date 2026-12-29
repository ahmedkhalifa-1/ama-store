/* The numbered head every section shares: 01 / The rack, then the title and
   the note. The number is what carries the reference site's rhythm. */
export default function SectionHead({ num, eyebrow, title, note, id, children }) {
  return (
    <header className="sec-head">
      <p className="sec-meta">
        {num ? <span className="sec-num">{num}</span> : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      </p>
      {title ? (
        <h2 className="sec-title" id={id}>
          {title}
        </h2>
      ) : null}
      {note ? <p className="sec-note">{note}</p> : null}
      {children}
    </header>
  )
}
