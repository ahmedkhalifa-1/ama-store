import { useEffect } from 'react'

/* A little depth on scroll: the element drifts by `strength` pixels as it
   crosses the viewport. Written straight to a CSS variable on the element so
   the page never re-renders while scrolling. */
export function useParallax(ref, strength = 22) {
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
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const span = vh / 2 + rect.height / 2
      const p = Math.min(1, Math.max(-1, (rect.top + rect.height / 2 - vh / 2) / span))
      el.style.setProperty('--par', (p * strength).toFixed(2) + 'px')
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
  }, [ref, strength])
}
