import { useEffect } from 'react'

/* A dialog takes the keyboard with it: focus moves inside when it opens,
   Tab stays inside while it is open, and focus goes back to whatever opened
   it when it closes. If another dialog sits on top, that one owns the keys. */
export function useFocusTrap(ref, active = true) {
  useEffect(() => {
    if (!active) return undefined
    const el = ref.current
    if (!el) return undefined

    const before = document.activeElement
    const items = () =>
      [...el.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((node) => node.getClientRects().length)

    const first = items()[0]
    if (first) {
      first.focus({ preventScroll: true })
    } else {
      el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
    }

    const onKey = (event) => {
      if (event.key !== 'Tab') return
      const covered = [...document.querySelectorAll('.bag__panel')].some(
        (panel) => panel !== el && panel.getClientRects().length
      )
      if (covered) return
      const list = items()
      if (!list.length) return
      const head = list[0]
      const tail = list[list.length - 1]
      if (!el.contains(document.activeElement)) {
        event.preventDefault()
        head.focus()
        return
      }
      if (event.shiftKey && document.activeElement === head) {
        event.preventDefault()
        tail.focus()
      } else if (!event.shiftKey && document.activeElement === tail) {
        event.preventDefault()
        head.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (before && before.focus && document.contains(before)) before.focus({ preventScroll: true })
    }
  }, [ref, active])
}

export default useFocusTrap
