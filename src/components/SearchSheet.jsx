import { useEffect, useRef } from 'react'
import { CloseIcon, SearchIcon } from './Icons.jsx'
import { FilterRow } from './FilterRow.jsx'
import site from '../data/site.js'

/* The search bar, and the filters that go with it. Text and filters narrow
   the same list: type "wool", pick size M, and only the wool pieces in M
   stay. */
export default function SearchSheet({
  open,
  value,
  onChange,
  filters,
  onFilters,
  options,
  count,
  onClear,
  onClose
}) {
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current && inputRef.current.focus(), 30)
      return () => clearTimeout(t)
    }
  }, [open])

  return (
    <div className="sheet" hidden={!open}>
      <div className="sheet__top">
        <SearchIcon className="sheet__icon" />
        <input
          ref={inputRef}
          type="search"
          placeholder={site.search.placeholder}
          aria-label={site.search.placeholder}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button className="sheet__x" type="button" aria-label="Close search" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <FilterRow
        options={options}
        filters={filters}
        onChange={onFilters}
        onClear={onClear}
        count={count}
      />
    </div>
  )
}
