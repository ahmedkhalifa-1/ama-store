import { useEffect, useRef } from 'react'
import site from '../data/site.js'
import { ArrowDownIcon } from './Icons.jsx'

/* The first screen is the wordmark, not a photograph.

   It is the raster mark from public/img/logo-mark.png at 899 x 429, so it is
   never drawn wider than 860px: past that it would be upscaled and go soft.
   On scroll it lifts, grows a little and fades, and the rest of the page
   comes up under it. */
export default function Hero({ empty = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const h = el.offsetHeight || 1
      const p = Math.min(1, Math.max(0, window.scrollY / h))
      el.style.setProperty('--hero-p', p.toFixed(3))
      el.style.setProperty('--hero-s', (1 + p * 0.07).toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="hero" ref={ref} aria-labelledby="heroTitle">
      <p className="hero__eyebrow eyebrow" data-reveal>
        {site.hero.eyebrow}
      </p>

      <h1 className="hero__mark" id="heroTitle">
        <img src="/img/logo-mark.png" alt="AMA" width="899" height="429" />
      </h1>

      <p className="hero__line" data-reveal>
        {empty ? site.hero.emptyLine : site.hero.line}
      </p>

      <a className="hero__cue" href="#rack">
        <span>{site.hero.cue}</span>
        <ArrowDownIcon />
      </a>
    </section>
  )
}
