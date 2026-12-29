import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loadProducts, loadSizeCharts, sortPieces } from '../lib/products'
import { useLocalState } from '../lib/useLocalState'
import { hasPrice, num } from '../lib/format'
import site from '../data/site'
import { seedProducts } from '../data/seed'

const StoreContext = createContext(null)

/* Holds the pieces (from Supabase), what he saved, and the bag.
   The bag and saved list live in localStorage so they survive a reload. */
export function StoreProvider({ children }) {
  const [data, setData] = useState({
    status: 'loading',
    products: [],
    source: 'seed',
    error: null
  })
  const [saved, setSaved] = useLocalState('ama-saved', [])
  const [bag, setBag] = useLocalState('ama-bag', [])
  const [sizeCharts, setSizeCharts] = useState({})

  useEffect(() => {
    let alive = true
    loadProducts()
      .then((result) => {
        if (!alive) return
        setData({ status: 'ready', ...result })
      })
      .catch((error) => {
        if (!alive) return
        console.error('[AMA] could not load pieces:', error)
        setData({ status: 'ready', products: seedProducts, source: 'seed', error })
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    loadSizeCharts()
      .then((charts) => {
        if (alive) setSizeCharts(charts || {})
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const pieces = useMemo(
    () => sortPieces(data.products.filter((p) => p.visible !== false)),
    [data.products]
  )

  const bySlug = useMemo(() => {
    const map = {}
    pieces.forEach((p) => {
      map[p.slug] = p
    })
    return map
  }, [pieces])

  const toggleSaved = useCallback(
    (slug) => {
      setSaved((current) =>
        current.includes(slug)
          ? current.filter((s) => s !== slug)
          : [...current, slug]
      )
    },
    [setSaved]
  )

  /* One of each. Every piece is a single unit picked by hand, so the bag
     never holds more than one of anything, whatever the stock column says. */
  const addToBag = useCallback(
    (slug, size) => {
      setBag((current) => {
        const index = current.findIndex(
          (line) => line.slug === slug && (line.size || '') === (size || '')
        )
        if (index !== -1) return current
        return [...current, { slug, size: size || '', qty: 1 }]
      })
    },
    [setBag]
  )

  const removeLine = useCallback(
    (index) => setBag((current) => current.filter((_, i) => i !== index)),
    [setBag]
  )

  const bagLines = useMemo(
    () =>
      bag
        .map((line) => ({ ...line, piece: bySlug[line.slug] }))
        .filter((line) => line.piece),
    [bag, bySlug]
  )

  const bagCount = useMemo(
    () => bagLines.reduce((n, line) => n + line.qty, 0),
    [bagLines]
  )

  const bagTotal = useMemo(() => {
    let total = 0
    let unknown = false
    bagLines.forEach((line) => {
      if (!hasPrice(line.piece)) unknown = true
      else total += Number(line.piece.price) * line.qty
    })
    if (unknown) return { text: 'Confirmed on WhatsApp', unknown: true }
    return { text: `${num(total)} EGP`, unknown: false }
  }, [bagLines])

  const value = {
    site,
    status: data.status,
    source: data.source,
    error: data.error,
    pieces,
    bySlug,
    sizeCharts,
    saved,
    savedPieces: saved.map((slug) => bySlug[slug]).filter(Boolean),
    toggleSaved,
    isSaved: (slug) => saved.includes(slug),
    bag,
    bagLines,
    bagCount,
    bagTotal,
    addToBag,
    removeLine
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
