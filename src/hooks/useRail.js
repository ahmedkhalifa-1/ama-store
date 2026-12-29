import { useEffect, useRef } from 'react'

/* The rail: one curved metal bar, the pieces hanging from it, and the swing.

   Everything here runs outside React's render loop on purpose. Dragging the
   rail moves the pieces 60 times a second; doing that through state would
   re-render the whole page on every frame. So React draws the pieces once,
   and this hook moves them directly with requestAnimationFrame. */

const SAG_DESKTOP = 24
const SAG_MOBILE = 14
const MAX_ANGLE = 17

export function useRail(count) {
  const scrollRef = useRef(null)
  const trackRef = useRef(null)
  const svgRef = useRef(null)
  const baseRef = useRef(null)
  const hiRef = useRef(null)
  const shadeRef = useRef(null)
  const pieceEls = useRef([])
  const movedRef = useRef(0)

  /* A click that ends a drag should not open the piece. */
  const wasDrag = () => movedRef.current > 8

  useEffect(() => {
    const sc = scrollRef.current
    const track = trackRef.current
    if (!sc || !track) return

    pieceEls.current.length = count

    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const items = []
    let raf = 0
    let last = 0
    let lastScroll = sc.scrollLeft
    let running = false
    let onScreen = true
    const drag = { on: false, x: 0, left: 0 }
    const wrap = sc.parentElement
    let stillTimer = 0

    /* Resting shows the back of each piece; any movement shows the front
       again. Half a second of stillness is long enough to read as a decision
       and long enough not to fire in the middle of a drag or a flick. */
    function markMoving() {
      if (!wrap) return
      wrap.classList.remove('is-still')
      clearTimeout(stillTimer)
      stillTimer = setTimeout(() => {
        if (!drag.on) wrap.classList.add('is-still')
      }, 520)
    }

    /* Every piece hangs on the same curve, so the hooks sit on the bar. */
    function layout() {
      const W = track.clientWidth
      if (!W) return
      const sag = W > 700 ? SAG_DESKTOP : SAG_MOBILE
      const els = pieceEls.current.filter(Boolean)

      els.forEach((el) => {
        const cx = el.offsetLeft + el.offsetWidth / 2
        const u = Math.min(1, Math.max(0, cx / W))
        el.style.setProperty('--off', (4 * sag * u * (1 - u)).toFixed(1) + 'px')
      })

      const y0 = 16
      const d = `M0 ${y0} Q ${W / 2} ${y0 + 2 * sag} ${W} ${y0}`
      ;[baseRef.current, hiRef.current, shadeRef.current].forEach((el) => {
        if (el) el.setAttribute('d', d)
      })
      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 0 ${W} 90`)
        svgRef.current.setAttribute('width', W)
        svgRef.current.setAttribute('height', 90)
      }
    }

    /* Each piece is a pendulum: dragging the rail pushes it back, a damped
       spring brings it home with a little overshoot. */
    function setup() {
      items.length = 0
      pieceEls.current
        .filter(Boolean)
        .forEach((el, i) =>
          items.push({ el, th: 0, w: 0, phase: i * 1.9, gain: 5.4 + i * 0.5 })
        )
      lastScroll = sc.scrollLeft
      last = 0
      if (reduce) {
        items.forEach((it) => {
          it.el.style.transform = 'none'
        })
        markMoving()
        return
      }
      start()
      markMoving()
    }

    function nudge(px) {
      items.forEach((it) => {
        it.w += -px * it.gain * 0.9
      })
      start()
    }

    function start() {
      if (running || !items.length) return
      running = true
      last = 0
      raf = requestAnimationFrame(tick)
    }

    function tick(now) {
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 0.016
      last = now

      const v = sc.scrollLeft - lastScroll
      lastScroll = sc.scrollLeft

      const K = 58
      const C = 6.2
      const drift = Math.sin(((now % 11000) / 11000) * Math.PI * 2)

      items.forEach((it) => {
        it.w += (-K * it.th - C * it.w) * dt
        it.w += -v * it.gain
        it.th += it.w * dt
        if (it.th > MAX_ANGLE) {
          it.th = MAX_ANGLE
          it.w *= 0.35
        }
        if (it.th < -MAX_ANGLE) {
          it.th = -MAX_ANGLE
          it.w *= 0.35
        }
        const idle =
          Math.sin(((now % 9000) / 9000) * Math.PI * 2 + it.phase) * 0.6 * drift
        it.el.style.transform = `rotate(${(it.th + idle).toFixed(2)}deg)`
      })

      if (document.hidden || !onScreen) {
        running = false
        return
      }
      raf = requestAnimationFrame(tick)
    }

    /* Mouse drag on a laptop. Touch and trackpads scroll the rail natively. */
    function onPointerDown(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return
      e.preventDefault()
      drag.on = true
      markMoving()
      drag.x = e.clientX
      drag.left = sc.scrollLeft
      movedRef.current = 0
      sc.classList.add('is-drag')
      start()
    }

    function onPointerMove(e) {
      if (!drag.on) return
      markMoving()
      const dx = e.clientX - drag.x
      movedRef.current = Math.max(movedRef.current, Math.abs(dx))
      const before = sc.scrollLeft
      const want = drag.left - dx
      sc.scrollLeft = want
      const lost = want - before - (sc.scrollLeft - before)
      if (Math.abs(lost) > 0.5) nudge(lost)
    }

    function onPointerUp() {
      if (!drag.on) return
      drag.on = false
      sc.classList.remove('is-drag')
      setTimeout(() => {
        movedRef.current = 0
      }, 0)
    }

    function onVisibility() {
      if (!document.hidden) start()
    }

    function onScroll() {
      start()
      markMoving()
    }

    sc.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    sc.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', layout)
    document.addEventListener('visibilitychange', onVisibility)

    let observer = null
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0].isIntersecting
          if (onScreen) start()
        },
        { threshold: 0.05 }
      )
      observer.observe(sc)
    }

    /* Two frames: one so the pieces exist, one so their widths are final. */
    const frameA = requestAnimationFrame(() => {
      layout()
      const frameB = requestAnimationFrame(() => {
        layout()
        setup()
      })
      frames.push(frameB)
    })
    const frames = [frameA]

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => layout()).catch(() => {})
    }

    return () => {
      frames.forEach((f) => cancelAnimationFrame(f))
      cancelAnimationFrame(raf)
      sc.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      sc.removeEventListener('scroll', onScroll)
      clearTimeout(stillTimer)
      if (wrap) wrap.classList.remove('is-still')
      window.removeEventListener('resize', layout)
      document.removeEventListener('visibilitychange', onVisibility)
      if (observer) observer.disconnect()
    }
  }, [count])

  return { scrollRef, trackRef, svgRef, baseRef, hiRef, shadeRef, pieceEls, wasDrag }
}
