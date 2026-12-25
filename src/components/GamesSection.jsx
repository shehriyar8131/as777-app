import { useState } from 'react'
import MaintenanceModal from './MaintenanceModal'

const allGames = [
  // Hot
  { id: 1,  name: 'Aviator',           provider: 'HOT',   badge: 'hot', cat: 'hot',        icon: 'bi-airplane-fill',       color: '#e63946', bg: 'linear-gradient(135deg,#8b0000,#e63946)' },
  { id: 2,  name: 'Aviator WG',        provider: 'WG',    badge: 'hot', cat: 'hot',        icon: 'bi-airplane-engines',    color: '#e63946', bg: 'linear-gradient(135deg,#7c0000,#c1121f)' },
  { id: 3,  name: 'Aviator Scribe',    provider: 'SCRIBE', badge:'hot', cat: 'hot',        icon: 'bi-send-fill',           color: '#e63946', bg: 'linear-gradient(135deg,#600,#e63946)' },
  { id: 4,  name: 'Chicken Road 2.0',  provider: 'iN',    badge: 'hot', cat: 'hot',        icon: 'bi-controller',          color: '#f4a261', bg: 'linear-gradient(135deg,#2d6a4f,#52b788)' },
  { id: 5,  name: 'WG Slot',           provider: 'WG',    badge: null,  cat: 'hot',        icon: 'bi-grid-3x3-gap-fill',   color: '#ffd700', bg: 'linear-gradient(135deg,#b5451b,#e76f51)' },
  { id: 6,  name: '9Wickets Sports',   provider: '9W',    badge: null,  cat: 'hot',        icon: 'bi-trophy-fill',         color: '#90e0ef', bg: 'linear-gradient(135deg,#023e8a,#0096c7)' },
  // Slots
  { id: 7,  name: 'Fortune Slot',      provider: 'PG',    badge: 'hot', cat: 'slot',       icon: 'bi-stars',               color: '#ffd700', bg: 'linear-gradient(135deg,#7b2d8b,#a855f7)' },
  { id: 8,  name: 'Dragon Spin',       provider: 'JIL',   badge: null,  cat: 'slot',       icon: 'bi-dice-5-fill',         color: '#ff6b35', bg: 'linear-gradient(135deg,#c1121f,#e63946)' },
  { id: 9,  name: 'Lucky 777',         provider: 'FC',    badge: 'hot', cat: 'slot',       icon: 'bi-currency-dollar',     color: '#ffd700', bg: 'linear-gradient(135deg,#1b4332,#40916c)' },
  // Cards
  { id: 10, name: 'Teen Patti',        provider: 'SB',    badge: null,  cat: 'cards',      icon: 'bi-suit-spade-fill',     color: '#90e0ef', bg: 'linear-gradient(135deg,#03045e,#0096c7)' },
  { id: 11, name: 'Andar Bahar',       provider: 'EVO',   badge: 'hot', cat: 'cards',      icon: 'bi-suit-heart-fill',     color: '#e63946', bg: 'linear-gradient(135deg,#370617,#e85d04)' },
  { id: 12, name: 'Baccarat',          provider: 'PP',    badge: null,  cat: 'cards',      icon: 'bi-suit-diamond-fill',   color: '#ffd700', bg: 'linear-gradient(135deg,#1a1a2e,#4a4a8a)' },
  // Fishing
  { id: 13, name: 'Fish Hunter',       provider: 'JDB',   badge: 'hot', cat: 'fishing',    icon: 'bi-water',               color: '#00b4d8', bg: 'linear-gradient(135deg,#03045e,#0077b6)' },
  { id: 14, name: 'Ocean King',        provider: 'FA',    badge: null,  cat: 'fishing',    icon: 'bi-tsunami',             color: '#48cae4', bg: 'linear-gradient(135deg,#023e8a,#48cae4)' },
  { id: 15, name: 'Dragon Fish',       provider: 'KM',    badge: 'hot', cat: 'fishing',    icon: 'bi-broadcast',           color: '#90e0ef', bg: 'linear-gradient(135deg,#005f73,#0a9396)' },
  // Sports
  { id: 16, name: 'Cricket Live',      provider: 'SB',    badge: 'hot', cat: 'sports',     icon: 'bi-trophy',              color: '#ffd700', bg: 'linear-gradient(135deg,#1b4332,#52b788)' },
  { id: 17, name: 'Football Pro',      provider: 'SBO',   badge: null,  cat: 'sports',     icon: 'bi-dribbble',            color: '#74c69d', bg: 'linear-gradient(135deg,#2d6a4f,#74c69d)' },
  { id: 18, name: 'Kabaddi Kings',     provider: 'KK',    badge: null,  cat: 'sports',     icon: 'bi-person-arms-up',      color: '#f4a261', bg: 'linear-gradient(135deg,#9d0208,#e85d04)' },
  // Blockchain
  { id: 19, name: 'Crypto Crash',      provider: 'BC',    badge: 'hot', cat: 'blockchain', icon: 'bi-currency-bitcoin',    color: '#f4a261', bg: 'linear-gradient(135deg,#1a1a1a,#f4a261)' },
  { id: 20, name: 'Dice NFT',          provider: 'BC',    badge: null,  cat: 'blockchain', icon: 'bi-boxes',               color: '#7c3aed', bg: 'linear-gradient(135deg,#1a0030,#7c3aed)' },
  { id: 21, name: 'Hash Lottery',      provider: 'HL',    badge: null,  cat: 'blockchain', icon: 'bi-hash',                color: '#00b4d8', bg: 'linear-gradient(135deg,#030637,#00b4d8)' },
]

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
      <div className="game-card-bg" style={{ background: game.bg }}>
        <i className={`bi ${game.icon}`} style={{ color: game.color, fontSize: 36, opacity: 0.9 }} aria-hidden="true"></i>
        <div className="game-card-gradient"></div>
      </div>

      {game.badge === 'hot' && (
        <span className="game-badge-hot" aria-label="Hot game">HOT</span>
      )}

      <button
        className="game-badge-fav"
        onClick={e => { e.stopPropagation(); setFav(f => !f) }}
        aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <i className={`bi ${fav ? 'bi-star-fill' : 'bi-star'}`} style={{ color: '#ffd700', fontSize: 13 }} aria-hidden="true"></i>
      </button>

      <span className="provider-tag">{game.provider}</span>
      <div className="game-card-name">{game.name}</div>
    </div>
  )
}

export default function GamesSection({ activeCategory }) {
  const [modal, setModal] = useState(null) // holds game name when open

  const games = activeCategory === 'hot'
    ? allGames.filter(g => g.cat === 'hot')
    : allGames.filter(g => g.cat === activeCategory)

  return (
    <section aria-label={`${activeCategory} games`}>
      <div className="section-header">
        <h2 className="section-title">
          <i className="bi bi-fire fire-icon" aria-hidden="true"></i>
          {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
        </h2>
        <div className="section-nav">
          <button className="nav-btn" aria-label="Previous"><i className="bi bi-chevron-left" aria-hidden="true"></i></button>
          <button className="filter-btn">All</button>
          <button className="nav-btn" aria-label="Next"><i className="bi bi-chevron-right" aria-hidden="true"></i></button>
        </div>
      </div>

      <div className="games-grid">
        {games.map(g => (
          <GameCard
            key={g.id}
            game={g}
            onClick={() => setModal(g.name)}
          />
        ))}
      </div>

      {modal && (
        <MaintenanceModal
          gameName={modal}
          onClose={() => setModal(null)}
        />
      )}
    </section>
  )
}
