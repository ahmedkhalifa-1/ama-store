import { useCallback, useEffect, useState } from 'react'

/* The piece page has its own address: #/piece/<slug>.
   That keeps the back button working and lets a link open one piece.

   Moving to that address uses history.pushState, so the page does not jump
   to the top when a piece opens or closes. */
const readHash = () => (typeof window === 'undefined' ? '' : window.location.hash || '')

export function useHashRoute() {
  const [hash, setHash] = useState(readHash)

  useEffect(() => {
    const sync = () => setHash(readHash())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const navigate = useCallback((next) => {
    const target = next ? `#/piece/${next}` : '#drop'
    try {
      window.history.pushState(null, '', target)
      setHash(target)
    } catch {
      window.location.hash = target
    }
  }, [])

  const match = /^#\/piece\/(.+)$/.exec(hash)
  const slug = match ? decodeURIComponent(match[1]) : null

  return {
    slug,
    hash,
    openPiece: useCallback((next) => navigate(next), [navigate]),
    closePiece: useCallback(() => navigate(null), [navigate])
  }
}
