import { useState, useRef } from 'react'
import MaintenanceModal from './MaintenanceModal'

import imgWildBounty   from '../assets/wildbountyshutdown.jpg'
import imgGaruda500    from '../assets/fortunegaruda1000.jpg'
import imgGaruda1000   from '../assets/fortunegaroda5000.jpg'
import imgAviator      from '../assets/aviator.jpg'
import imgChicken      from '../assets/chickenroad.jpg'
import img9Wickets     from '../assets/9wickets.jpg'
import imgPiggyBank    from '../assets/piggybank.jpg'
import imgCrash        from '../assets/crash.jpg'
import imgCrazy777     from '../assets/crazy777.jpg'
import imgSpribeAvi    from '../assets/spribe-aviator.jpg'
import imgWgAvi        from '../assets/wg-aviator.jpg'
import imgMini1        from '../assets/minigaes1.jpg'
import imgMini2        from '../assets/minigamespribe.jpg'
import imgMini3        from '../assets/wgminigames.jpg'
import imgMini4        from '../assets/minigaes-2.jpg'
import imgMini5        from '../assets/minigames2j.jpg'
import imgMini6        from '../assets/minigames.jpg'
import imgJilliSlot    from '../assets/jilli.jpg'
import imgPgSlot       from '../assets/pgslot.jpg'
import imgWgSlot       from '../assets/wgslot.jpg'
import imgFunTaSlot    from '../assets/jdbfuntoshot.jpg'
import imgFcSlot       from '../assets/fcslot.jpg'
import imgPPSlot       from '../assets/pp slot.jpg'
import imgJilliCards   from '../assets/jillicards.jpg'
import imgWgCards      from '../assets/wgcards.jpg'
import imgKingMidas    from '../assets/kingmidas.jpg'
import imgJilliFishing from '../assets/jillifihing.jpg'
import imgWgFishing    from '../assets/wgfishing.jpg'
import imgYgrFishing   from '../assets/ygrfishing.jpg'
import imgEvoLive      from '../assets/evolive.jpg'
import imgPpLive       from '../assets/pplive.jpg'
import imgSexyLive     from '../assets/sexylive.jpg'
import imgSabaSports   from '../assets/sabasports.jpg'
import imgWgSports     from '../assets/wgspoorts.jpg'

export const categories = [
  {
    id: 'hot', label: 'Hot', icon: 'bi-fire',
    games: [
      { id:1,  name:'Aviator',              provider:'HOT',   badge:'hot', img: imgAviator },
      { id:2,  name:'Aviator',              provider:'WG',    badge:'hot', img: imgWgAvi },
      { id:3,  name:'Aviator',              provider:'SPRIBE',badge:'hot', img: imgSpribeAvi },
      { id:4,  name:'Chicken Road 2.0',     provider:'iN',    badge:'hot', img: imgChicken },
      { id:5,  name:'WG Slot',              provider:'WG',    badge:null,  img: imgWgSlot },
      { id:6,  name:'9Wickets Sports',      provider:'9W',    badge:null,  img: img9Wickets },
      { id:7,  name:'JILI Slot',            provider:'JILI',  badge:null,  img: imgJilliSlot },
      { id:8,  name:'PG Slot',              provider:'PG',    badge:null,  img: imgPgSlot },
      { id:9,  name:'JILI Cards',           provider:'JILI',  badge:null,  img: imgJilliCards },
      { id:10, name:'Piggy Bank',           provider:'JDB',   badge:'hot', img: imgPiggyBank },
      { id:11, name:'Crash',                provider:'WG',    badge:'hot', img: imgCrash },
      { id:12, name:'Crazy777',             provider:'WG',    badge:'hot', img: imgCrazy777 },
      { id:13, name:'Wild Bounty Showdown', provider:'WG',    badge:'hot', img: imgWildBounty },
      { id:14, name:'Fortune Garuda 500',   provider:'JILI',  badge:'hot', img: imgGaruda500 },
      { id:15, name:'Fortune Garuda 1000',  provider:'JILI',  badge:'hot', img: imgGaruda1000 },
    ],
  },
  {
    id: 'blockchain', label: 'Blockchain', icon: 'bi-boxes',
    games: [
      { id:20, name:'Mini Games', provider:'2J',    badge:'hot', img: imgMini1 },
      { id:21, name:'Mini Games', provider:'SPRIBE',badge:'hot', img: imgMini2 },
      { id:22, name:'Mini Games', provider:'WG',    badge:null,  img: imgMini3 },
      { id:23, name:'Mini Games', provider:'iN',    badge:null,  img: imgMini4 },
      { id:24, name:'Mini Games', provider:'JILI',  badge:null,  img: imgMini5 },
      { id:25, name:'Mini Games', provider:'MG',    badge:null,  img: imgMini6 },
    ],
  },
  {
    id: 'slot', label: 'Slot', icon: 'bi-controller',
    games: [
      { id:30, name:'JILI Slot',  provider:'JILI', badge:'hot', img: imgJilliSlot },
      { id:31, name:'PG Slot',    provider:'PG',   badge:'hot', img: imgPgSlot },
      { id:32, name:'WG Slot',    provider:'WG',   badge:null,  img: imgWgSlot },
      { id:33, name:'FunTa Slot', provider:'JDB',  badge:null,  img: imgFunTaSlot },
      { id:34, name:'FC Slot',    provider:'FC',   badge:null,  img: imgFcSlot },
      { id:35, name:'PP Slot',    provider:'PP',   badge:null,  img: imgPPSlot },
    ],
  },
  {
    id: 'cards', label: 'Cards', icon: 'bi-suit-spade-fill',
    games: [
      { id:40, name:'JILI Cards',      provider:'JILI', badge:'hot', img: imgJilliCards },
      { id:41, name:'WG Cards',        provider:'WG',   badge:null,  img: imgWgCards },
      { id:42, name:'KingMidas Cards', provider:'KM',   badge:null,  img: imgKingMidas },
    ],
  },
  {
    id: 'fishing', label: 'Fishing', icon: 'bi-water',
    games: [
      { id:50, name:'JILI Fishing', provider:'JILI', badge:'hot', img: imgJilliFishing },
      { id:51, name:'WG Fishing',   provider:'WG',   badge:null,  img: imgWgFishing },
      { id:52, name:'YGR Fishing',  provider:'YGR',  badge:null,  img: imgYgrFishing },
    ],
  },
  {
    id: 'live', label: 'Live', icon: 'bi-camera-video-fill',
    games: [
      { id:60, name:'EVO Live',  provider:'EVO',  badge:null,  img: imgEvoLive },
      { id:61, name:'PP Live',   provider:'PP',   badge:'hot', img: imgPpLive },
      { id:62, name:'Sexy Live', provider:'SEXY', badge:'hot', img: imgSexyLive },
    ],
  },
  {
    id: 'sports', label: 'Sports', icon: 'bi-trophy-fill',
    games: [
      { id:70, name:'9Wickets Sports', provider:'9W',   badge:null,  img: img9Wickets },
      { id:71, name:'SABA Sports',     provider:'SABA', badge:'hot', img: imgSabaSports },
      { id:72, name:'WG Sports',       provider:'WG',   badge:null,  img: imgWgSports },
    ],
  },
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

function CategorySection({ cat, onGameClick }) {
  const [page, setPage] = useState(0)
  const ref = useRef(null)
  const total = Math.max(1, Math.ceil(cat.games.length / PAGE))
  const visible = cat.games.slice(page * PAGE, page * PAGE + PAGE)

  const goTo = p => {
    setPage(Math.min(Math.max(0, p), total - 1))
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <section id={`cat-${cat.id}`} aria-label={`${cat.label} games`}>
      <div className="section-header">
        <h2 className="section-title">
          <i className={`bi ${cat.icon} fire-icon`} aria-hidden="true" />
          {cat.label}
        </h2>
        <div className="section-nav">
          <button className="nav-btn" onClick={() => goTo(page - 1)} disabled={page === 0} title="Previous">
            <i className="bi bi-chevron-left" />
          </button>
          <button className="filter-btn">All</button>
          <button className="nav-btn" onClick={() => goTo(page + 1)} disabled={page >= total - 1} title="Next">
            <i className="bi bi-chevron-right" />
          </button>
        </div>
      </div>
      <div className="games-grid" ref={ref}>
        {visible.map(g => (
          <GameCard key={g.id} game={g} onClick={() => onGameClick(g.name)} />
        ))}
      </div>
    </section>
  )
}

export default function GamesSection({ activeCategory }) {
  const [modal, setModal] = useState(null)

  return (
    <div>
      {categories.map(cat => (
        <CategorySection key={cat.id} cat={cat} onGameClick={setModal} />
      ))}
      {modal && <MaintenanceModal gameName={modal} onClose={() => setModal(null)} />}
    </div>
  )
}
