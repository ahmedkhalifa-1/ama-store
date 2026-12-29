import { useState } from 'react'

/* Height and weight in, a size out.

   The numbers come from public.size_charts in Supabase, the same table the
   dashboard reads. If a garment type has no rows yet, this stays hidden. */

function score(row, height, weight) {
  const minH = row.min_height_cm ?? 0
  const maxH = row.max_height_cm ?? 999
  const minW = row.min_weight_kg ?? 0
  const maxW = row.max_weight_kg ?? 999
  const midH = row.min_height_cm != null && row.max_height_cm != null
    ? (row.min_height_cm + row.max_height_cm) / 2
    : height
  const midW = row.min_weight_kg != null && row.max_weight_kg != null
    ? (row.min_weight_kg + row.max_weight_kg) / 2
    : weight

  return (
    (height >= minH && height <= maxH ? 0 : 1) +
    (weight >= minW && weight <= maxW ? 0 : 1) +
    Math.abs(midH - height) +
    Math.abs(midW - weight) * 1.5
  )
}

export default function SizeFinder({ chart, pieceSize }) {
  const [open, setOpen] = useState(false)
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [result, setResult] = useState(null)

  const rows = Array.isArray(chart) ? chart : []
  if (!rows.length) return null

  function find(event) {
    event.preventDefault()
    const h = Number(height)
    const w = Number(weight)
    if (!h || !w) {
      setResult({ error: 'Put your height and weight in.' })
      return
    }
    const best = [...rows].sort((a, b) => score(a, h, w) - score(b, h, w))[0]
    if (!best) {
      setResult({ error: 'No size for that yet.' })
      return
    }
    setResult({ size: best.size_label })
  }

  return (
    <div className="finder">
      <button
        className="finder__open"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Close size guide' : 'Find my size'}
      </button>

      {open ? (
        <form className="finder__box" onSubmit={find}>
          <div className="finder__row">
            <div className="finder__field">
              <label htmlFor="finderHeight">Height (cm)</label>
              <input
                id="finderHeight"
                type="number"
                inputMode="numeric"
                min="120"
                max="220"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="175"
              />
            </div>
            <div className="finder__field">
              <label htmlFor="finderWeight">Weight (kg)</label>
              <input
                id="finderWeight"
                type="number"
                inputMode="numeric"
                min="35"
                max="180"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="72"
              />
            </div>
          </div>

          <button className="btn btn--line finder__go" type="submit">
            Show my size
          </button>

          {result?.error ? <p className="finder__out">{result.error}</p> : null}

          {result?.size ? (
            <p className="finder__out">
              Your size is <b>{result.size}</b>.
              {pieceSize ? (
                String(pieceSize).toUpperCase() === String(result.size).toUpperCase() ? (
                  <> This piece is <b>{pieceSize}</b> — your size.</>
                ) : (
                  <> This piece is <b>{pieceSize}</b>.</>
                )
              ) : null}
            </p>
          ) : null}

          <p className="finder__fine">
            A guide, not a promise. The measurements above are the piece itself.
          </p>
        </form>
      ) : null}
    </div>
  )
}
