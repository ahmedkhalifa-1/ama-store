import { useEffect, useRef, useState } from 'react'
import site from '../data/site.js'
import { hasPrice, money, whatsappLink } from '../lib/format.js'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { CloseIcon } from './Icons.jsx'
import { useFocusTrap } from '../hooks/useFocusTrap.js'

/* The bag.

   Two ways out of it, in this order:
   1. Send the order here — it goes into the orders table and AMA sees it in
      the dashboard with the reference number.
   2. The same order as a WhatsApp message, if he would rather answer there.

   Nothing is paid on the site either way. */
export default function BagDrawer({ open, lines, total, onClose, onRemove }) {
  const canPlace = Boolean(isSupabaseConfigured && supabase)
  const [step, setStep] = useState('bag')
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState(null)
  const panelRef = useRef(null)

  useFocusTrap(panelRef, open)

  useEffect(() => {
    if (!open) {
      setStep('bag')
      setError('')
    }
  }, [open])

  /* The message has to be enough for AMA to pick the piece off the rack
     without a second question: what it is, which size, what it costs and
     the piece's own reference. */
  const orderLines = lines.map((line) => {
    const piece = line.piece
    const size = line.size ? ` — size ${line.size}` : ''
    const price = hasPrice(piece) ? ` — ${money(piece)}` : ' — price on request'
    return `${piece.name}${size}${price} — ref ${line.slug}`
  })
  const message = `Hi AMA, I want to order:\n${orderLines.join('\n')}\nTotal: ${total.text}`

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function sendOrder(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Name and phone, please.')
      return
    }
    if (!canPlace) {
      setError('Please send this order on WhatsApp.')
      return
    }

    const items = lines.map((line) => ({
      product_id: /^[0-9a-f-]{36}$/i.test(String(line.piece.id || '')) ? line.piece.id : null,
      slug: line.slug,
      name: line.piece.name,
      size: line.size || null,
      qty: line.qty,
      price: hasPrice(line.piece) ? Number(line.piece.price) : null
    }))

    setBusy(true)
    setError('')

    const { data, error: sendError } = await supabase.rpc('place_order', {
      p_name: form.name.trim(),
      p_phone: form.phone.trim(),
      p_address: form.address.trim(),
      p_city: form.city.trim(),
      p_notes: form.notes.trim(),
      p_items: items,
      p_shipping: 0
    })

    setBusy(false)

    if (sendError) {
      setError(sendError.message)
      return
    }

    setPlaced(data || {})
    setStep('done')
  }

  return (
    <div className="bag" hidden={!open}>
      <div className="bag__scrim" onClick={onClose} />
      <aside className="bag__panel" role="dialog" aria-modal="true" aria-label="Your bag" ref={panelRef}>
        <header className="bag__head">
          <p className="bag__title">
            {step === 'details' ? 'Your details' : step === 'done' ? 'Sent' : 'Your bag'}
          </p>
          <button className="bag__x" type="button" aria-label="Close bag" onClick={onClose}>
            <CloseIcon />
          </button>
        </header>

        {step === 'bag' ? (
          <>
            <ul className="bag__list">
              {lines.map((line, i) => (
                <li className="bag__line" key={`${line.slug}-${line.size}-${i}`}>
                  <img src={line.piece.images.front || ''} alt="" />
                  <span>
                    <span className="bag__name">{line.piece.short_name || line.piece.name}</span>
                    <span className="bag__sub">
                      {line.size ? `Size ${line.size}` : 'One size'} ·{' '}
                      {hasPrice(line.piece) ? money(line.piece) : site.pricePlaceholder}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="bag__rm"
                    aria-label="Remove"
                    onClick={() => onRemove(i)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <p className="bag__empty" hidden={lines.length > 0}>
              {site.bag.empty}
            </p>

            <div className="bag__foot" hidden={lines.length === 0}>
              <p className="bag__sum">
                <span>Subtotal</span>
                <span>{total.text}</span>
              </p>
              {!canPlace ? (
                <a
                  className="btn btn--solid bag__send"
                  href={whatsappLink(site.brand.whatsapp, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {site.bag.sendWa}
                </a>
              ) : (
                <>
                  <button
                    className="btn btn--solid bag__send"
                    type="button"
                    onClick={() => setStep('details')}
                  >
                    {site.bag.send}
                  </button>
                  <a
                    className="btn btn--line bag__wa"
                    href={whatsappLink(site.brand.whatsapp, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Send on WhatsApp instead
                  </a>
                </>
              )}
              <p className="bag__fine">{site.bag.fine}</p>
            </div>
          </>
        ) : null}

        {step === 'details' ? (
          <form className="order" onSubmit={sendOrder}>
            <div className="order__field">
              <label htmlFor="oName">Name</label>
              <input
                id="oName"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                autoComplete="name"
                required
              />
            </div>
            <div className="order__field">
              <label htmlFor="oPhone">Phone / WhatsApp</label>
              <input
                id="oPhone"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                inputMode="tel"
                autoComplete="tel"
                placeholder="01xxxxxxxxx"
                required
              />
            </div>
            <div className="order__field">
              <label htmlFor="oCity">City</label>
              <input
                id="oCity"
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
                autoComplete="address-level2"
              />
            </div>
            <div className="order__field">
              <label htmlFor="oAddress">Address</label>
              <textarea
                id="oAddress"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                rows={2}
                autoComplete="street-address"
              />
            </div>
            <div className="order__field">
              <label htmlFor="oNotes">Anything else</label>
              <input
                id="oNotes"
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)}
              />
            </div>

            <p className="order__sum">
              <span>{lines.length} piece{lines.length === 1 ? '' : 's'}</span>
              <span>{total.text}</span>
            </p>

            {error ? <p className="order__err">{error}</p> : null}

            <button className="btn btn--solid bag__send" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send the order'}
            </button>
            <button className="btn btn--line bag__wa" type="button" onClick={() => setStep('bag')}>
              Back to the bag
            </button>
            <p className="bag__fine">{site.bag.fine}</p>
          </form>
        ) : null}

        {step === 'done' ? (
          <div className="order__done">
            <p className="order__ref">{placed?.reference || 'Order sent'}</p>
            <p className="order__doneText">
              AMA has the order and will confirm the piece, the total and the delivery on
              WhatsApp before anything is paid.
            </p>
            <a
              className="btn btn--line bag__wa"
              href={whatsappLink(
                site.brand.whatsapp,
                `Hi AMA, I sent order ${placed?.reference || ''} on the site.`
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message AMA now
            </a>
            <button className="btn btn--solid bag__send" type="button" onClick={onClose}>
              Close
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  )
}
