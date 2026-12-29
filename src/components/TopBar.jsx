import { BagIcon, HeartIcon, SearchIcon } from './Icons.jsx'

export default function TopBar({
  scrolled,
  searchOpen,
  savedOpen,
  bagOpen,
  savedCount,
  bagCount,
  onSearch,
  onSaved,
  onBag
}) {
  return (
    <header className={`bar${scrolled ? ' is-scrolled' : ''}`}>
      <div className="bar__tools">
        <button
          className="icon"
          type="button"
          aria-label="Search the drop"
          aria-expanded={searchOpen}
          onClick={onSearch}
        >
          <SearchIcon />
        </button>
        <button
          className="icon"
          type="button"
          aria-label="Saved pieces"
          aria-expanded={savedOpen}
          onClick={onSaved}
        >
          <HeartIcon />
          <span className="badge" hidden={savedCount === 0}>
            {savedCount}
          </span>
        </button>
        <button
          className="icon"
          type="button"
          aria-label="Your bag"
          aria-expanded={bagOpen}
          onClick={onBag}
        >
          <BagIcon />
          <span className="badge" hidden={bagCount === 0}>
            {bagCount}
          </span>
        </button>
      </div>
    </header>
  )
}
