export default function SavedPanel({ open, pieces, onOpen }) {
  return (
    <div className="saved" hidden={!open}>
      <p className="saved__title">Saved</p>
      <ul className="saved__list">
        {pieces.map((piece) => (
          <li key={piece.slug}>
            <button type="button" onClick={() => onOpen(piece.slug)}>
              {piece.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="saved__empty" hidden={pieces.length > 0}>
        Nothing saved yet. Tap the heart on a piece.
      </p>
    </div>
  )
}
