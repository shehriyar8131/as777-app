import imgHot        from '../assets/hot.jpg'
import imgBlockchain from '../assets/blockchain.jpg'
import imgSlot       from '../assets/slot.jpg'
import imgCards      from '../assets/cards.jpg'
import imgSports     from '../assets/sports.jpg'
import imgLive       from '../assets/live.jpg'

const categories = [
  { id: 'hot',        img: imgHot,        label: 'Hot' },
  { id: 'blockchain', img: imgBlockchain, label: 'Blockchain' },
  { id: 'slot',       img: imgSlot,       label: 'Slot' },
  { id: 'cards',      img: imgCards,      label: 'Cards' },
  { id: 'fishing',    img: null,          label: 'Fishing' },
  { id: 'sports',     img: imgSports,     label: 'Sports' },
  { id: 'live',       img: imgLive,       label: 'Live' },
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
          title={cat.label}
        >
          <div className="cat-icon">
            {cat.img
              ? <img src={cat.img} alt={cat.label} className="cat-icon-img" />
              : <i className="bi bi-water" style={{ fontSize: 20, color: active === cat.id ? '#000' : '#39ff14' }} aria-hidden="true"></i>
            }
          </div>
          <span className="cat-label">{cat.label}</span>
        </button>
      ))}
    </nav>
  )
}
