const categories = [
  { id: 'hot',        icon: 'bi-fire',              label: 'Hot' },
  { id: 'blockchain', icon: 'bi-boxes',             label: 'Blockchain' },
  { id: 'slot',       icon: 'bi-controller',        label: 'Slot' },
  { id: 'cards',      icon: 'bi-suit-spade-fill',   label: 'Cards' },
  { id: 'fishing',    icon: 'bi-water',             label: 'Fishing' },
  { id: 'sports',     icon: 'bi-trophy-fill',       label: 'Sports' },
  { id: 'live',       icon: 'bi-camera-video-fill', label: 'Live' },
]

export default function CategoryNav({ active, onChange }) {
  return (
    <nav className="category-nav" aria-label="Game categories">
      {categories.map(cat => (
        <button
          key={cat.id}
          className={`cat-item${active === cat.id ? ' active' : ''}`}
          onClick={() => onChange(cat.id)}
          aria-pressed={active === cat.id}
          aria-label={cat.label}
          style={{ background: 'transparent', border: 'none' }}
        >
          <div className="cat-icon">
            <i className={`bi ${cat.icon}`} aria-hidden="true"></i>
          </div>
          <span className="cat-label">{cat.label}</span>
        </button>
      ))}
    </nav>
  )
}
