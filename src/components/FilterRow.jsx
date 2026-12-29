import site from '../data/site.js'
import { ChevronIcon, CloseIcon } from './Icons.jsx'

/* Search and filters, together.

   Three compact pickers — size, type, availability — that sit under the
   search box. Native selects on purpose: on a phone they open the system
   picker instead of a wall of controls, and they stay keyboard-friendly. */

function Picker({ label, value, options, onChange }) {
  const chosen = options.find((option) => option.value === value)

  return (
    <label className={`fsel${value ? ' is-on' : ''}`}>
      <span className="fsel__label">{chosen ? chosen.label : label}</span>
      <ChevronIcon />
      {/* The real control, invisible under the chip: tapping the chip opens
          the phone's own picker, and a keyboard still works. */}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{site.search.all}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function FilterRow({ options, filters, onChange, onClear, count }) {
  const any = Boolean(filters.size || filters.type || filters.availability)

  return (
    <div className="filters">
      <div className="filters__row">
        <Picker
          label={site.search.size}
          value={filters.size}
          options={options.sizes}
          onChange={(size) => onChange({ ...filters, size })}
        />
        <Picker
          label={site.search.type}
          value={filters.type}
          options={options.types}
          onChange={(type) => onChange({ ...filters, type })}
        />
        <Picker
          label={site.search.availability}
          value={filters.availability}
          options={options.availability}
          onChange={(availability) => onChange({ ...filters, availability })}
        />
        {any ? (
          <button className="filters__clear" type="button" onClick={onClear}>
            {site.search.clear}
          </button>
        ) : null}
      </div>
      <p className="filters__count" aria-live="polite">
        {site.search.count(count)}
      </p>
    </div>
  )
}

/* What is filtering right now, on the page itself, each one removable. */
export function FilterChips({ filters, options, onChange, onClear }) {
  const chips = []
  const find = (list, value) => (list.find((o) => o.value === value) || {}).label || value

  if (filters.size) {
    chips.push({
      key: 'size',
      label: `${site.search.size}: ${find(options.sizes, filters.size)}`,
      clear: () => onChange({ ...filters, size: '' })
    })
  }
  if (filters.type) {
    chips.push({
      key: 'type',
      label: find(options.types, filters.type),
      clear: () => onChange({ ...filters, type: '' })
    })
  }
  if (filters.availability) {
    chips.push({
      key: 'availability',
      label: find(options.availability, filters.availability),
      clear: () => onChange({ ...filters, availability: '' })
    })
  }

  if (!chips.length) return null

  return (
    <div className="chips">
      {chips.map((chip) => (
        <button className="chip" type="button" key={chip.key} onClick={chip.clear}>
          <span>{chip.label}</span>
          <CloseIcon />
        </button>
      ))}
      <button className="chip chip--clear" type="button" onClick={onClear}>
        {site.search.clear}
      </button>
    </div>
  )
}
