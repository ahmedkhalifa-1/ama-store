export default function Tabs({ categories, active, onChange }) {
  return (
    <nav className="tabs" aria-label="Shop by category">
      {categories.map((category) => (
        <button
          key={category.id}
          className="tab"
          type="button"
          aria-pressed={category.id === active}
          onClick={() => onChange(category.id)}
        >
          {category.label}
        </button>
      ))}
    </nav>
  )
}
