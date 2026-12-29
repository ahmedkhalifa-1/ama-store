import { useEffect, useMemo, useRef, useState } from 'react'
import site from '../data/site.js'
import { hasPrice, money, whatsappLink } from '../lib/format.js'
import {
  MEASUREMENTS,
  cmValue,
  conditionLabel,
  conditionScale,
  garmentGroup,
  garmentLabel,
  garmentName,
  sourceLabel
} from '../lib/labels.js'
import {
  ArrowRightIcon,
  ChevronIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon
} from './Icons.jsx'
import SizeFinder from './SizeFinder.jsx'
import { useFocusTrap } from '../hooks/useFocusTrap.js'

/* One piece, alone on the page.

   Two halves, on purpose. The photos keep the editorial treatment of the
   entry; everything to the right of them is ruthlessly plain, the way a
   resale listing has to be: breadcrumb, condition on a three-step scale,
   price with the shipping line under it, one black action and two outlines,
   the measurements with the trust line, tags, the seller's notes, then more
   from the drop. */
export default function PiecePage({
  piece,
  chart,
  others,
  index,
  total,
  saved,
  onToggleSaved,
  onClose,
  onNext,
  onOpenPiece,
  onGoType,
  onAddToBag
}) {
  const [size, setSize] = useState(piece.size_label || null)
  const [slide, setSlide] = useState(0)
  const [sizeWarning, setSizeWarning] = useState(false)
  const galleryRef = useRef(null)
  const dialogRef = useRef(null)

  useFocusTrap(dialogRef)

  const preview = site.preview
  const sold = piece.status === 'sold'
  const reserved = piece.status === 'reserved'
  const orderable = !sold && !reserved

  const shots = useMemo(
    () =>
      [
        { key: 'front', name: 'Front', src: piece.images.front },
        { key: 'back', name: 'Back', src: piece.images.back },
        { key: 'side', name: 'Side', src: piece.images.side },
        { key: 'styling', name: 'Styling', src: piece.images.styling }
      ].filter((shot) => shot.src),
    [piece]
  )

  const measured = MEASUREMENTS.filter((m) => piece.measurements[m.key] != null)
  const source = sourceLabel(piece.source_type)
  const many = shots.length > 1
  const scale = conditionScale(piece.condition)
  const style = garmentLabel(piece.garment_type)

  const detailRows = [
    {
      title: 'Details',
      body: [
        piece.attributes.fabric ? `Fabric: ${piece.attributes.fabric}.` : '',
        piece.attributes.fit ? `Fit: ${piece.attributes.fit}.` : ''
      ]
        .filter(Boolean)
        .join(' ')
    },
    {
      title: 'Delivery',
      body: 'Arranged on WhatsApp. Port Said pickup or courier, agreed before payment.'
    },
    {
      title: 'Care',
      body: piece.attributes.care || 'Confirmed with the piece.'
    }
  ].filter((row) => row.body)

  function goToSlide(i) {
    const el = galleryRef.current
    if (!el) return
    const next = Math.min(Math.max(i, 0), shots.length - 1)
    el.scrollTo({ left: el.clientWidth * next, behavior: 'smooth' })
    setSlide(next)
  }

  function onGalleryScroll() {
    const el = galleryRef.current
    if (!el || !el.clientWidth) return
    setSlide(Math.round(el.scrollLeft / el.clientWidth))
  }

  /* Every piece opens on its first photo, the front, and on nothing else. */
  useEffect(() => {
    setSlide(0)
    const el = galleryRef.current
    if (el) el.scrollLeft = 0
  }, [piece.slug])

  /* The arrow keys walk the photos while the piece is open. */
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') goToSlide(slide - 1)
      if (event.key === 'ArrowRight') goToSlide(slide + 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [slide, shots.length])

  function addToBag() {
    if (!orderable) return
    if (piece.sizes.length && !size) {
      setSizeWarning(true)
      return
    }
    onAddToBag(piece.slug, size)
  }

  const askText = sold
    ? `Hi AMA, the ${piece.name} is sold — do you have something like it?`
    : `Hi AMA, I would like to ask about the ${piece.name} (${index}).`
  const photosText = `Hi AMA, can I see more photos of the ${piece.name} (${index})?`

  return (
    <div className="pv is-open" role="dialog" aria-modal="true" aria-label="Piece" ref={dialogRef}>
      <div className="pv__bar">
        <button className="pv__close" type="button" onClick={onClose}>
          <CloseIcon />
          <span>Close</span>
        </button>
        <p className="pv__count">
          {index} / {total}
        </p>
        <button
          className="pv__save"
          type="button"
          aria-pressed={saved}
          onClick={() => onToggleSaved(piece.slug)}
        >
          <HeartIcon />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {orderable ? (
        <div className="pv__dock">
          <div className="pv__dockPrice">
            <span>{hasPrice(piece) ? money(piece) : 'Price on request'}</span>
            <i>{size ? `Size ${size}` : piece.size_label ? `Size ${piece.size_label}` : piece.sizes.length ? 'Choose a size' : 'One size'}</i>
          </div>
          <button className="btn btn--solid pv__dockBtn" type="button" onClick={addToBag}>
            Add to bag
          </button>
        </div>
      ) : null}

      <div className="pv__body">
        <div className="pv__media">
          <div className="pv__frame">
            <div className="pv__gallery" ref={galleryRef} onScroll={onGalleryScroll}>
              {shots.length ? (
                shots.map((shot, i) => (
                  <div className={`pv__slide${i === slide ? ' is-on' : ''}`} key={shot.key}>
                    {/* Painted as a background and multiplied with the page
                        colour: the sticky media column traps mix-blend-mode
                        and would leave the photo's white box on show. */}
                    <span
                      className="pv__photo"
                      role="img"
                      aria-label={`${piece.name}, photo ${i + 1}`}
                      aria-hidden={i === slide ? undefined : 'true'}
                      style={{ backgroundImage: `url("${shot.src}")` }}
                    />
                  </div>
                ))
              ) : (
                <div className="pv__slide is-empty">
                  <span className="pv__ph">Photos of this piece are coming.</span>
                </div>
              )}
            </div>

            {many ? (
              <>
                <button
                  className="pvg__arrow pvg__arrow--prev"
                  type="button"
                  aria-label="Previous photo"
                  disabled={slide === 0}
                  onClick={() => goToSlide(slide - 1)}
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  className="pvg__arrow pvg__arrow--next"
                  type="button"
                  aria-label="Next photo"
                  disabled={slide === shots.length - 1}
                  onClick={() => goToSlide(slide + 1)}
                >
                  <ChevronRightIcon />
                </button>
              </>
            ) : null}
          </div>

          <div className="pvg__meta">
            <p className="pvg__count" aria-live="polite">
              <b>{Math.min(slide + 1, shots.length || 1)}</b> / {shots.length || 1}
            </p>
            {many ? <p className="pvg__hint">Swipe or use the arrows</p> : null}
          </div>
        </div>

        <div className="pv__info">
          <nav className="crumb" aria-label="Breadcrumb">
            <button type="button" onClick={onClose}>
              AMA
            </button>
            <span className="crumb__sep" aria-hidden="true">
              ›
            </span>
            <span>{garmentGroup(piece.garment_type)}</span>
            <span className="crumb__sep" aria-hidden="true">
              ›
            </span>
            {piece.garment_type ? (
              <button type="button" onClick={() => onGoType(piece.garment_type)}>
                {style}
              </button>
            ) : (
              <span>{style}</span>
            )}
            <span className="crumb__sep" aria-hidden="true">
              ›
            </span>
            <span className="crumb__here">{piece.short_name || piece.name}</span>
          </nav>

          <h2 className="pv__name">{piece.name}</h2>

          <div className="cond">
            <p className="cond__label">
              Condition
              {scale.label || conditionLabel(piece.condition) ? (
                <> <b>{scale.label || conditionLabel(piece.condition)}</b></>
              ) : null}
            </p>
            {scale.level ? (
              <div className="cond__scale" aria-hidden="true">
                {[1, 2, 3].map((step) => (
                  <span key={step} className={`cond__step${step <= scale.level ? ' is-on' : ''}`} />
                ))}
              </div>
            ) : null}
            <p className="cond__note">
              {piece.condition_note ||
                (scale.level
                  ? 'Worn as the photos show.'
                  : 'Condition confirmed on WhatsApp before you pay.')}
            </p>
          </div>

          <p className="pv__price">
            {hasPrice(piece) ? money(piece) : 'Price on request'}
            {sold ? <span className="pv__sold">Sold</span> : null}
            {reserved ? <span className="pv__sold">Reserved</span> : null}
          </p>
          <p className="pv__ship">Shipping: arranged on WhatsApp — Port Said pickup or courier.</p>

          <div className="cta">
            {sold || reserved ? (
              <p className="soldnote">
                {sold
                  ? 'Sold. Every piece here is one of one, so this one does not come back.'
                  : 'Reserved for a buyer. If it frees up it comes back on this page.'}
              </p>
            ) : (
              <div className="cta__row">
                {/* One of each: a piece is a single unit, so there is no
                    quantity to choose. */}
                <button className="btn btn--solid cta__main" type="button" onClick={addToBag}>
                  Add to bag
                </button>
              </div>
            )}

            <div className="cta__second">
              <a
                className="btn btn--line"
                href={whatsappLink(site.brand.whatsapp, askText)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {sold ? 'Ask about something like it' : 'Ask about this piece'}
              </a>
              <a
                className="btn btn--line"
                href={whatsappLink(site.brand.whatsapp, photosText)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask for more photos
              </a>
            </div>

          </div>

          <div className="meas">
            <div className="meas__head">
              <p className="meas__title">Measurements</p>
              <p className="meas__note">{measured.length ? 'Taken flat, in cm' : ''}</p>
            </div>
            {measured.length ? (
              <dl className={`meas__grid meas__grid--${Math.min(measured.length, 4)}`}>
                {measured.map((m) => (
                  <div className="meas__cell" key={m.key}>
                    <dt className="meas__k">{m.label}</dt>
                    <dd className="meas__v">
                      {cmValue(piece.measurements[m.key])}
                      <i>cm</i>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="meas__empty">
                Not measured yet. Ask on WhatsApp and we send them before you pay.
              </p>
            )}
            {piece.size_label ? (
              <p className="meas__note meas__label">Label says {piece.size_label}</p>
            ) : null}
            {measured.length ? (
              <p className="trust">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M2.5 8.5 6 12l7.5-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Measured flat, by hand, in cm.</span>
              </p>
            ) : null}
          </div>

          {orderable ? <SizeFinder chart={chart} pieceSize={piece.size_label} /> : null}

          {piece.sizes.length && orderable ? (
            <div className="opt">
              <p className="opt__label">Size</p>
              <div className="sizes">
                {piece.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`size${size === s ? ' is-on' : ''}`}
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s)
                      setSizeWarning(false)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {sizeWarning ? <p className="opt__note">Pick a size first.</p> : null}
            </div>
          ) : null}

          <ul className="tags">
            {piece.attributes.colour ? <li>{piece.attributes.colour}</li> : null}
            {style ? <li>{garmentName(piece.garment_type)}</li> : null}
            {piece.attributes.fabric ? <li>{piece.attributes.fabric}</li> : null}
            {piece.size_label ? <li>Size {piece.size_label}</li> : null}
          </ul>

          <section className="seller">
            <p className="seller__title">Our notes</p>
            <p className="seller__text">
              {piece.description ||
                'Nothing written about this one yet. AMA answers anything you ask on WhatsApp.'}
            </p>
            {piece.source_name ? (
              <p className="seller__source">Sourced: {piece.source_name}</p>
            ) : null}
          </section>

          {/* Open from the start: nothing about the piece needs a tap to be
              read. Each one still closes. */}
          <div className="acc">
            {detailRows.map((row) => (
              <details className="acc__item" key={row.title} open>
                <summary>
                  {row.title}
                  <ChevronIcon />
                </summary>
                <p>{row.body}</p>
              </details>
            ))}
          </div>

          <button className="pv__next" type="button" onClick={onNext}>
            <span>Next piece</span>
            <ArrowRightIcon className="w-[18px] h-[11px]" />
          </button>
        </div>

        {others && others.length ? (
          <section className="more" aria-label="More from the drop">
            <p className="more__title">More from the drop</p>
            <div className="more__row">
              {others.map((other) => (
                <button
                  key={other.slug}
                  className="more__item"
                  type="button"
                  onClick={() => onOpenPiece(other.slug)}
                >
                  <span
                    className="more__shot"
                    style={{ backgroundImage: other.images.front ? `url("${other.images.front}")` : 'none' }}
                  />
                  <span className="more__name">{other.short_name || other.name}</span>
                  <span className="more__price">
                    {other.status === 'sold'
                      ? 'Sold'
                      : hasPrice(other)
                        ? money(other)
                        : site.pricePlaceholder}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
