import { useState, useEffect, useRef } from 'react'
import MaintenanceModal from './MaintenanceModal'

import imgAviator   from '../assets/aviator.jpg'
import imgSpribe    from '../assets/spribe-aviator.jpg'
import imgWgAviator from '../assets/wg-aviator.jpg'
import imgChicken   from '../assets/chickenroad.jpg'
import imgWgSlot    from '../assets/wgslot.jpg'
import img9Wickets  from '../assets/9wickets.jpg'

const allGames = [
  // Hot
  { id: 1,  name: 'Aviator',         provider: 'HOT',   badge: 'hot', cat: 'hot',        img: imgAviator },
  { id: 2,  name: 'Aviator',         provider: 'WG',    badge: 'hot', cat: 'hot',        img: imgWgAviator },
  { id: 3,  name: 'Aviator',         provider: 'SPRIBE',badge: 'hot', cat: 'hot',        img: imgSpribe },
  { id: 4,  name: 'Chicken Road 2',  provider: 'iN',    badge: 'hot', cat: 'hot',        img: imgChicken },
  { id: 5,  name: 'WG Slot',         provider: 'WG',    badge: null,  cat: 'hot',        img: imgWgSlot },
  { id: 6,  name: '9Wickets Sports', provider: '9W',    badge: null,  cat: 'hot',        img: img9Wickets },
  // Slot
  { id: 7,  name: 'WG Slot',         provider: 'WG',    badge: 'hot', cat: 'slot',       img: imgWgSlot },
  { id: 8,  name: 'Chicken Road 2',  provider: 'iN',    badge: null,  cat: 'slot',       img: imgChicken },
  { id: 9,  name: 'Aviator',         provider: 'HOT',   badge: 'hot', cat: 'slot',       img: imgAviator },
  { id: 10, name: 'WG Aviator',      provider: 'WG',    badge: null,  cat: 'slot',       img: imgWgAviator },
  { id: 11, name: 'Aviator',         provider: 'SPRIBE',badge: null,  cat: 'slot',       img: imgSpribe },
  { id: 12, name: '9Wickets Sports', provider: '9W',    badge: null,  cat: 'slot',       img: img9Wickets },
  // Cards
  { id: 13, name: 'Aviator',         provider: 'SPRIBE',badge: null,  cat: 'cards',      img: imgSpribe },
  { id: 14, name: 'WG Aviator',      provider: 'WG',    badge: 'hot', cat: 'cards',      img: imgWgAviator },
  { id: 15, name: 'WG Slot',         provider: 'WG',    badge: null,  cat: 'cards',      img: imgWgSlot },
  { id: 16, name: 'Chicken Road 2',  provider: 'iN',    badge: 'hot', cat: 'cards',      img: imgChicken },
  // Fishing
  { id: 17, name: 'Fish Hunter',     provider: 'JDB',   badge: 'hot', cat: 'fishing',    img: imgWgSlot },
  { id: 18, name: 'Ocean King',      provider: 'FA',    badge: null,  cat: 'fishing',    img: imgAviator },
  { id: 19, name: 'Dragon Fish',     provider: 'KM',    badge: 'hot', cat: 'fishing',    img: imgChicken },
  { id: 20, name: 'Deep Sea',        provider: 'WG',    badge: null,  cat: 'fishing',    img: imgWgAviator },
  // Sports
  { id: 21, name: '9Wickets Sports', provider: '9W',    badge: 'hot', cat: 'sports',     img: img9Wickets },
  { id: 22, name: 'Chicken Road 2',  provider: 'iN',    badge: null,  cat: 'sports',     img: imgChicken },
  { id: 23, name: 'Aviator',         provider: 'WG',    badge: null,  cat: 'sports',     img: imgWgAviator },
  { id: 24, name: 'WG Slot',         provider: 'WG',    badge: 'hot', cat: 'sports',     img: imgWgSlot },
  // Blockchain
  { id: 25, name: 'Aviator',         provider: 'SPRIBE',badge: 'hot', cat: 'blockchain', img: imgSpribe },
  { id: 26, name: 'WG Slot',         provider: 'WG',    badge: null,  cat: 'blockchain', img: imgWgSlot },
  { id: 27, name: '9Wickets Sports', provider: '9W',    badge: null,  cat: 'blockchain', img: img9Wickets },
  { id: 28, name: 'Chicken Road 2',  provider: 'iN',    badge: 'hot', cat: 'blockchain', img: imgChicken },
  // Live
  { id: 29, name: 'Aviator',         provider: 'HOT',   badge: 'hot', cat: 'live',       img: imgAviator },
  { id: 30, name: 'WG Aviator',      provider: 'WG',    badge: null,  cat: 'live',       img: imgWgAviator },
  { id: 31, name: 'Chicken Road 2',  provider: 'iN',    badge: null,  cat: 'live',       img: imgChicken },
  { id: 32, name: 'WG Slot',         provider: 'WG',    badge: 'hot', cat: 'live',       img: imgWgSlot },
]

const PAGE = 6

function GameCard({ game, onClick }) {
  const [fav, setFav] = useState(false)
  return (
    <div
      className="game-card"
      role="button"
      tabIndex={0}
      aria-label={`Play ${game.name}`}
      title={`${game.name} – Under Maintenance`}
      onClick={onClick}
      onKeyDown={e => e.key === 'Enter' && onClick()}
    >
      <img src={game.img} alt={game.name} className="game-card-img" />
      <div className="game-card-gradient" />
      {game.badge === 'hot' && <span className="game-badge-hot">HOT</span>}
      <button
        className="game-badge-fav"
        onClick={e => { e.stopPropagation(); setFav(f => !f) }}
        aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
      >
        <i className={`bi ${fav ? 'bi-star-fill' : 'bi-star'}`} style={{ color: '#ffd700', fontSize: 13 }} />
      </button>
      <span className="provider-tag">{game.provider}</span>
      <div className="game-card-name">{game.name}</div>
    </div>
  )
}

export default function GamesSection({ activeCategory }) {
  const [modal, setModal] = useState(null)
  const [page, setPage]   = useState(0)
  const gridRef           = useRef(null)

  // reset page when category changes
  useEffect(() => { setPage(0) }, [activeCategory])

  const games      = allGames.filter(g => g.cat === activeCategory)
  const totalPages = Math.ceil(games.length / PAGE)
  const visible    = games.slice(page * PAGE, page * PAGE + PAGE)

  const goTo = p => {
    setPage(p)
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const label = activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)

  return (
    <section aria-label={`${label} games`}>
      <div className="section-header">
        <h2 className="section-title">
          <i className="bi bi-fire fire-icon" aria-hidden="true" />
          {label}
        </h2>
        <div className="section-nav">
          <button
            className="nav-btn"
            onClick={() => goTo(Math.max(0, page - 1))}
            disabled={page === 0}
            aria-label="Previous"
            title="Previous"
          >
            <i className="bi bi-chevron-left" />
          </button>
          <span className="page-indicator">{page + 1}/{totalPages}</span>
          <button
            className="nav-btn"
            onClick={() => goTo(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            aria-label="Next"
            title="Next"
          >
            <i className="bi bi-chevron-right" />
          </button>
        </div>
      </div>

      <div className="games-grid" ref={gridRef}>
        {visible.map(g => (
          <GameCard key={g.id} game={g} onClick={() => setModal(g.name)} />
        ))}
      </div>

      {modal && <MaintenanceModal gameName={modal} onClose={() => setModal(null)} />}
    </section>
  )
}
