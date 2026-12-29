/* The line icons the store uses. Kept in one file so they all share the
   same stroke weight. */

export function SearchIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  )
}

export function HeartIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />
    </svg>
  )
}

export function BagIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 8h14l-1.1 11.2a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4L5 8Z" />
      <path d="M9 8V6.6a3 3 0 0 1 6 0V8" />
    </svg>
  )
}

export function CloseIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 2l12 12M14 2 2 14" />
    </svg>
  )
}

export function ArrowDownIcon({ className = 'w-3 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 12 20" aria-hidden="true">
      <path d="M6 0v17M1 12.5 6 18l5-5.5" />
    </svg>
  )
}

export function ArrowRightIcon({ className = 'w-4 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 20 12" aria-hidden="true">
      <path d="M0 6h17M12 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function ChevronLeftIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M8 1 3 6l5 5" />
    </svg>
  )
}

export function ChevronRightIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M4 1l5 5-5 5" />
    </svg>
  )
}

export function ChevronIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M1 4l5 5 5-5" />
    </svg>
  )
}
