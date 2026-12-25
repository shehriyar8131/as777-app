import { useState, useEffect, useRef } from 'react'
import MaintenanceModal from './MaintenanceModal'

// ── Hot ──
import imgWildBounty from '../assets/wildbountyshutdown.jpg'
import imgGaruda500  from '../assets/fortunegaruda1000.jpg'
import imgGaruda1000  from '../assets/fortunegaroda5000.jpg'
import imgAviator     from '../assets/aviator.jpg'
import imgChicken     from '../assets/chickenroad.jpg'
import img9Wickets    from '../assets/9wickets.jpg'

// ── Blockchain / Mini Games ──
import imgMini1   from '../assets/minigaes1.jpg'
import imgMini2   from '../assets/minigamespribe.jpg'
import imgMini3   from '../assets/wgminigames.jpg'
import imgMini4   from '../assets/minigaes-2.jpg'
import imgMini5   from '../assets/minigames2j.jpg'
import imgMini6   from '../assets/minigames.jpg'

// ── Slot ──
import imgJilliSlot  from '../assets/jilli.jpg'
import imgPgSlot     from '../assets/pgslot.jpg'
import imgWgSlot     from '../assets/wgslot.jpg'
import imgFunTaSlot  from '../assets/jdbfuntoshot.jpg'
import imgFcSlot     from '../assets/fcslot.jpg'
import imgPPSlot     from '../assets/pp slot.jpg'

// ── Cards ──
import imgJilliCards from '../assets/jillicards.jpg'
import imgWgCards     from '../assets/wgcards.jpg'
import imgKingMidas   from '../assets/kingmidas.jpg'

// ── Fishing ──
import imgJilliFishing from '../assets/jillifihing.jpg'
import imgWgFishing     from '../assets/wgfishing.jpg'
import imgYgrFishing    from '../assets/ygrfishing.jpg'

// ── Live ──
import imgEvoLive  from '../assets/evolive.jpg'
import imgPpLive   from '../assets/pplive.jpg'
import imgSexyLive from '../assets/sexylive.jpg'

// ── Sports ──
import imgSabaSports from '../assets/sabasports.jpg'
import imgWgSports    from '../assets/wgspoorts.jpg'

const allGames = [
  // Hot
  { id: 1,  name: 'Wild Bounty Showdown', provider: 'WG',    badge: 'hot', cat: 'hot',        img: imgWildBounty },
  { id: 2,  name: 'Fortune Garuda 500',   provider: 'JILI',  badge: 'hot', cat: 'hot',        img: imgGaruda500 },
  { id: 3,  name: 'Fortune Garuda 1000',  provider: 'JILI',  badge: 'hot', cat: 'hot',        img: imgGaruda1000 },
  { id: 4,  name: 'Aviator',              provider: 'HOT',   badge: 'hot', cat: 'hot',        img: imgAviator },
  { id: 5,  name: 'Chicken Road 2',       provider: 'iN',    badge: 'hot', cat: 'hot',        img: imgChicken },
  { id: 6,  name: '9Wickets Sports',      provider: '9W',    badge: null,  cat: 'hot',        img: img9Wickets },
  // Blockchain / Mini Games
  { id: 7,  name: 'Mini Games', provider: '2J',     badge: 'hot', cat: 'blockchain', img: imgMini1 },
  { id: 8,  name: 'Mini Games', provider: 'SPRIBE', badge: 'hot', cat: 'blockchain', img: imgMini2 },
  { id: 9,  name: 'Mini Games', provider: 'WG',     badge: null,  cat: 'blockchain', img: imgMini3 },
  { id: 10, name: 'Mini Games', provider: 'iN',     badge: null,  cat: 'blockchain', img: imgMini4 },
  { id: 11, name: 'Mini Games', provider: 'JILI',   badge: null,  cat: 'blockchain', img: imgMini5 },
  { id: 12, name: 'Mini Games', provider: 'MG',     badge: null,  cat: 'blockchain', img: imgMini6 },
  // Slot
  { id: 13, name: 'JILI Slot',  provider: 'JILI', badge: 'hot', cat: 'slot', img: imgJilliSlot },
  { id: 14, name: 'PG Slot',    provider: 'PG',   badge: 'hot', cat: 'slot', img: imgPgSlot },
  { id: 15, name: 'WG Slot',    provider: 'WG',   badge: null,  cat: 'slot', img: imgWgSlot },
  { id: 16, name: 'FunTa Slot', provider: 'JDB',  badge: null,  cat: 'slot', img: imgFunTaSlot },
  { id: 17, name: 'FC Slot',    provider: 'FC',   badge: null,  cat: 'slot', img: imgFcSlot },
  { id: 18, name: 'PP Slot',    provider: 'PP',   badge: null,  cat: 'slot', img: imgPPSlot },
  // Cards
  { id: 19, name: 'JILI Cards',      provider: 'JILI', badge: 'hot', cat: 'cards', img: imgJilliCards },
  { id: 20, name: 'WG Cards',        provider: 'WG',   badge: null,  cat: 'cards', img: imgWgCards },
  { id: 21, name: 'KingMidas Cards', provider: 'KM',   badge: null,  cat: 'cards', img: imgKingMidas },
  // Fishing
  { id: 22, name: 'JILI Fishing', provider: 'JILI', badge: 'hot', cat: 'fishing', img: imgJilliFishing },
  { id: 23, name: 'WG Fishing',   provider: 'WG',  badge: null,  cat: 'fishing', img: imgWgFishing },
  { id: 24, name: 'YGR Fishing',  provider: 'YGR', badge: null,  cat: 'fishing', img: imgYgrFishing },
  // Live
  { id: 25, name: 'EVO Live',  provider: 'EVO',  badge: null,  cat: 'live', img: imgEvoLive },
  { id: 26, name: 'PP Live',   provider: 'PP',   badge: 'hot', cat: 'live', img: imgPpLive },
  { id: 27, name: 'Sexy Live', provider: 'SEXY', badge: 'hot', cat: 'live', img: imgSexyLive },
  // Sports
  { id: 28, name: '9Wickets Sports', provider: '9W',   badge: null,  cat: 'sports', img: img9Wickets },
  { id: 29, name: 'SABA Sports',     provider: 'SABA', badge: 'hot', cat: 'sports', img: imgSabaSports },
  { id: 30, name: 'WG Sports',       provider: 'WG',   badge: null,  cat: 'sports', img: imgWgSports },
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
  const totalPages = Math.max(1, Math.ceil(games.length / PAGE))
  const visible    = games.slice(page * PAGE, page * PAGE + PAGE)

  const goTo = p => {
    setPage(Math.min(Math.max(0, p), totalPages - 1))
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const label =
    activeCategory === 'blockchain'
      ? 'Blockchain'
      : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)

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
            onClick={() => goTo(page - 1)}
            disabled={page === 0}
            aria-label="Previous"
            title="Previous"
          >
            <i className="bi bi-chevron-left" />
          </button>
          <span className="page-indicator">{page + 1}/{totalPages}</span>
          <button
            className="nav-btn"
            onClick={() => goTo(page + 1)}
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
