import { useEffect, useMemo, useState } from 'react'
import { StoreProvider, useStore } from './store/StoreContext.jsx'
import { useHashRoute } from './hooks/useHashRoute.js'
import { useReveal } from './hooks/useReveal.js'
import site from './data/site.js'
import { garmentLabel } from './lib/labels.js'

import TopBar from './components/TopBar.jsx'
import SearchSheet from './components/SearchSheet.jsx'
import SavedPanel from './components/SavedPanel.jsx'
import Hero from './components/Hero.jsx'
import Feature from './components/Feature.jsx'
import PieceGrid from './components/PieceGrid.jsx'
import Stage from './components/Stage.jsx'
import Label from './components/Label.jsx'
import Archive from './components/Archive.jsx'
import Footer from './components/Footer.jsx'
import PiecePage from './components/PiecePage.jsx'
import PieceMissing from './components/PieceMissing.jsx'
import BagDrawer from './components/BagDrawer.jsx'

const EMPTY_FILTERS = { size: '', type: '', availability: '' }
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

const sizeRank = (value) => {
  const at = SIZE_ORDER.indexOf(String(value).toUpperCase())
  return at === -1 ? 99 : at
}

/* The filter choices come from the pieces themselves: no size, type or
   availability is ever offered that the rack cannot answer. */
function buildOptions(pieces) {
  const sizes = new Set()
  const types = new Map()

  pieces.forEach((piece) => {
    const own = piece.sizes && piece.sizes.length
      ? piece.sizes
      : piece.size_label
        ? [piece.size_label]
        : []
    own.forEach((size) => {
      if (size) sizes.add(String(size).toUpperCase())
    })
    if (piece.garment_type) types.set(piece.garment_type, garmentLabel(piece.garment_type))
  })

  return {
    sizes: [...sizes]
      .sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b))
      .map((value) => ({ value, label: value })),
    types: [...types.entries()]
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([value, label]) => ({ value, label })),
    availability: [
      { value: 'available', label: site.search.available },
      { value: 'sold', label: site.search.sold }
    ]
  }
}

/* Text search and the filters are one question: does this piece answer both?
   They narrow the same list instead of replacing each other. */
function matches(piece, query, filters) {
  const q = query.trim().toLowerCase()

  if (q) {
    const hay = [
      piece.name,
      piece.short_name,
      piece.brand,
      piece.description,
      piece.size_label,
      garmentLabel(piece.garment_type),
      piece.attributes.fabric,
      piece.attributes.colour,
      piece.attributes.fit
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!hay.includes(q)) return false
  }

  if (filters.size) {
    const own = [piece.size_label, ...(piece.sizes || [])]
      .filter(Boolean)
      .map((size) => String(size).toUpperCase())
    if (!own.includes(filters.size.toUpperCase())) return false
  }

  if (filters.type && piece.garment_type !== filters.type) return false

  if (filters.availability === 'available' && piece.status === 'sold') return false
  if (filters.availability === 'sold' && piece.status !== 'sold') return false

  return true
}

function Storefront() {
  const {
    pieces,
    bySlug,
    sizeCharts,
    status,
    source,
    error,
    saved,
    savedPieces,
    toggleSaved,
    isSaved,
    bagCount,
    bagLines,
    bagTotal,
    addToBag,
    removeLine
  } = useStore()

  const { slug, openPiece, closePiece } = useHashRoute()

  const [category, setCategory] = useState(site.categories[0].id)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [searchOpen, setSearchOpen] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const current = slug ? bySlug[slug] : null
  const missing = Boolean(slug) && status === 'ready' && !current

  const inCategory = useMemo(
    () => pieces.filter((p) => (p.category || 'clothes') === category),
    [pieces, category]
  )

  const options = useMemo(() => buildOptions(inCategory), [inCategory])

  const shown = useMemo(
    () => inCategory.filter((piece) => matches(piece, query, filters)),
    [inCategory, query, filters]
  )

  const filtering = Boolean(query.trim() || filters.size || filters.type || filters.availability)

  const emptyLine =
    (site.categories.find((c) => c.id === category) || {}).empty || site.rack.empty

  const indexOf = (piece) =>
    String(pieces.findIndex((p) => p.slug === piece.slug) + 1).padStart(2, '0')

  useReveal([pieces.length, category, filtering])

  /* Lock the page behind the piece page and the bag. */
  const locked = Boolean(current) || missing || bagOpen
  useEffect(() => {
    document.body.classList.toggle('is-locked', locked)
    return () => document.body.classList.remove('is-locked')
  }, [locked])

  /* A thin line under the top bar once the page moves, and a progress line
     that tells a phone user how much is left. */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 6)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0
      document.documentElement.style.setProperty('--scroll', p.toFixed(4))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Escape closes whatever is open, top layer first. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (bagOpen) setBagOpen(false)
      else if (current) closePiece()
      if (searchOpen) {
        setSearchOpen(false)
        setQuery('')
      }
      setSavedOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [bagOpen, current, searchOpen, closePiece])

  function openPieceAndClosePanels(nextSlug) {
    setSavedOpen(false)
    setSearchOpen(false)
    setBagOpen(false)
    openPiece(nextSlug)
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
    setQuery('')
  }

  /* The breadcrumb's garment link: show that garment type on the rack. */
  function goToType(type) {
    setFilters({ ...EMPTY_FILTERS, type })
    setQuery('')
    closePiece()
    const rack = document.getElementById('rack')
    if (rack) rack.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function goNext() {
    if (!current) return
    const pool = inCategory.length ? inCategory : pieces
    const at = pool.findIndex((p) => p.slug === current.slug)
    const next = pool[(at + 1) % pool.length]
    if (next) openPiece(next.slug)
  }

  return (
    <>
      <TopBar
        scrolled={scrolled}
        searchOpen={searchOpen}
        savedOpen={savedOpen}
        bagOpen={bagOpen}
        savedCount={saved.length}
        bagCount={bagCount}
        onSearch={() => {
          const next = !searchOpen
          setSearchOpen(next)
          setSavedOpen(false)
          setBagOpen(false)
          if (!next) setQuery('')
        }}
        onSaved={() => {
          setSavedOpen((open) => !open)
          setSearchOpen(false)
          setBagOpen(false)
        }}
        onBag={() => {
          setBagOpen((open) => !open)
          setSavedOpen(false)
          setSearchOpen(false)
        }}
      />

      <SearchSheet
        open={searchOpen}
        value={query}
        onChange={setQuery}
        filters={filters}
        onFilters={setFilters}
        options={options}
        count={shown.length}
        onClear={clearFilters}
        onClose={() => {
          setSearchOpen(false)
          setQuery('')
        }}
      />

      <div className="progress" aria-hidden="true" />

      <SavedPanel open={savedOpen} pieces={savedPieces} onOpen={openPieceAndClosePanels} />

      <main>
        <Hero empty={status === 'ready' && pieces.length === 0} />

        <Feature
          pieces={[...pieces].sort((a, b) => (a.status === 'sold' ? 1 : 0) - (b.status === 'sold' ? 1 : 0))}
          onOpen={openPieceAndClosePanels}
        />

        <Stage
          key={category}
          pieces={shown}
          total={inCategory.length}
          filtering={filtering}
          category={category}
          onCategory={setCategory}
          filters={filters}
          options={options}
          onFilters={setFilters}
          onClearFilters={clearFilters}
          onOpenPiece={openPieceAndClosePanels}
          emptyLine={emptyLine}
          status={status}
        />

        <PieceGrid pieces={pieces} onOpenPiece={openPieceAndClosePanels} />

        <Label />
        <Archive
          pieces={pieces.filter((p) => p.status === 'sold')}
          onOpenPiece={openPieceAndClosePanels}
        />
      </main>

      <Footer />

      {current ? (
        <PiecePage
          key={current.slug}
          piece={current}
          chart={sizeCharts[current.garment_type]}
          index={indexOf(current)}
          total={String(pieces.length).padStart(2, '0')}
          others={pieces.filter((p) => p.slug !== current.slug)}
          saved={isSaved(current.slug)}
          onToggleSaved={toggleSaved}
          onClose={closePiece}
          onNext={goNext}
          onOpenPiece={openPiece}
          onGoType={goToType}
          onAddToBag={(pieceSlug, size) => {
            addToBag(pieceSlug, size)
            setBagOpen(true)
          }}
        />
      ) : null}

      {missing ? <PieceMissing onClose={closePiece} /> : null}

      <BagDrawer
        open={bagOpen}
        lines={bagLines}
        total={bagTotal}
        onClose={() => setBagOpen(false)}
        onRemove={removeLine}
      />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Storefront />
    </StoreProvider>
  )
}
