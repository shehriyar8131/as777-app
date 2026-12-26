import { useState } from 'react'
import toast from 'react-hot-toast'
import { APK_URL, WHATSAPP_URL } from '../config'

// Promo banner images (promopic.png to promopic9.png)
import pic0 from '../assets/promopic.png'
import pic1 from '../assets/promopic1.png'
import pic2 from '../assets/promopic2.png'
import pic3 from '../assets/promopic3.png'
import pic4 from '../assets/promopic4.png'
import pic5 from '../assets/promopic5.png'
import pic6 from '../assets/promopic6.png'
import pic7 from '../assets/promopic7.png'
import pic8 from '../assets/promopic8.png'
import pic9 from '../assets/promopic9.png'

// ── Top tabs
const TOP_TABS = ['Event', 'Unclaimed', 'Mission', 'VIP', 'History']

// ── Left sidebar categories
const SIDEBAR_CATS = [
  { id: 'all',       icon: 'bi-grid-fill',        label: 'All' },
  { id: 'cooperate', icon: 'bi-arrow-repeat',      label: 'cooperate' },
  { id: 'wallet',    icon: 'bi-bag-fill',          label: 'Wallet' },
  { id: 'connect',   icon: 'bi-megaphone-fill',    label: 'connect' },
]

// ── All promo banner cards (Event tab)
// action: 'apk' → APK download, 'whatsapp' → WhatsApp support
const ALL_PROMOS = [
  { id: 1,  img: pic0,  cat: 'all',       action: 'apk',       title: 'No Wallet Promo',    highlight: 'No',  sub: 'Deposit using No Wallet\nDaily deposit\nUp to',   amount: 'Rs 99,999' },
  { id: 2,  img: pic1,  cat: 'all',       action: 'whatsapp',  title: 'No Wallet Promo',    highlight: 'No',  sub: 'Withdrawal using No Wallet\nDaily withdrawal\nUp to', amount: 'Rs 99,999' },
  { id: 3,  img: pic2,  cat: 'cooperate', action: 'whatsapp',  title: 'No Wallet Promo',    highlight: 'No',  sub: 'Using No Wallet\nDaily deposit ranking\nUp to',   amount: 'Rs 99,999' },
  { id: 4,  img: pic3,  cat: 'cooperate', action: 'whatsapp',  title: 'No Wallet Promo',    highlight: 'No',  sub: 'Every top-up\nGifts with every pen',               amount: '3.0%' },
  { id: 5,  img: pic4,  cat: 'wallet',    action: 'apk',       title: 'No Wallet User Guide',highlight: 'No',  sub: 'Lightning-fast deposits\nand withdrawals',         amount: '' },
  { id: 6,  img: pic5,  cat: 'cooperate', action: 'whatsapp',  title: 'Daily rankings',     highlight: 'Daily rankings', sub: 'Deposit competition\nI will be the champion',  amount: '' },
  { id: 7,  img: pic6,  cat: 'all',       action: 'whatsapp',  title: 'Invitation Bonus',   highlight: 'Bonus',  sub: 'Recommendation bonus',  amount: 'Rs 600' },
  { id: 8,  img: pic7,  cat: 'all',       action: 'whatsapp',  title: 'Referral Rewards',   highlight: 'Rewards', sub: 'Invite a friend and receive', amount: 'Rs 2000' },
  { id: 9,  img: pic8,  cat: 'all',       action: 'whatsapp',  title: 'Invitation Bonus',   highlight: 'Bonus',  sub: 'Up to 3.0% commission\nreward per day',          amount: '' },
  { id: 10, img: pic9,  cat: 'all',       action: 'whatsapp',  title: 'Invitation Bonus',   highlight: 'Bonus',  sub: 'Invite friends earn',   amount: 'Rs 200 every day' },
]

// ── Mission tasks
const MISSIONS = [
  { id: 1, icon: 'bi-link-45deg',     title: 'Link Not Only Wallet for payment',  reward: 'Rs 20.00–999.00' },
  { id: 2, icon: 'bi-phone-fill',     title: 'Login to the APP (First deposit)',   reward: 'Rs 100.00–999.00' },
  { id: 3, icon: 'bi-person-plus-fill', title: 'Sign up an account',              reward: 'Rs 20.00–999.00' },
]

export default function Promo() {
  const [topTab, setTopTab]       = useState('Event')
  const [sidecat, setSidecat]     = useState('all')
  const [modal, setModal]         = useState(null)   // promo obj or null
  const [redeemCode, setRedeemCode] = useState('')
  const [missionTab, setMissionTab] = useState('Newplayer')

  const filtered = ALL_PROMOS.filter(p => sidecat === 'all' || p.cat === sidecat)

  const handleRedeem = () => {
    toast.error('Under maintenance. Please check back later!', { duration: 3000 })
    setModal(null)
    setRedeemCode('')
  }

  return (
    <main className="promo-v2-page">

      {/* ── Top Tab Bar ── */}
      <div className="pv2-top-tabs">
        {TOP_TABS.map(t => (
          <button
            key={t}
            className={`pv2-top-tab${topTab === t ? ' active' : ''}`}
            onClick={() => setTopTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ══ EVENT TAB ══ */}
      {topTab === 'Event' && (
        <div className="pv2-body">
          {/* Left Sidebar */}
          <aside className="pv2-sidebar">
            {SIDEBAR_CATS.map(cat => (
              <button
                key={cat.id}
                className={`pv2-side-btn${sidecat === cat.id ? ' active' : ''}`}
                onClick={() => setSidecat(cat.id)}
              >
                <i className={`bi ${cat.icon} pv2-side-icon`}></i>
                <span className="pv2-side-label">{cat.label}</span>
              </button>
            ))}
            <div className="pv2-side-divider" />
            <button className="pv2-side-btn" onClick={() => toast.error('Under maintenance!')}>
              <i className="bi bi-clock-history pv2-side-icon"></i>
              <span className="pv2-side-label">History</span>
            </button>
            <button className="pv2-side-btn" onClick={() => toast.error('Under maintenance!')}>
              <i className="bi bi-arrow-clockwise pv2-side-icon"></i>
              <span className="pv2-side-label">Refresh</span>
            </button>
            <button
              className="pv2-side-btn pv2-side-redeem"
              onClick={() => setModal({ title: 'Bonus Redemption', id: 0 })}
            >
              <i className="bi bi-ticket-perforated-fill pv2-side-icon"></i>
              <span className="pv2-side-label">Redeem</span>
            </button>
          </aside>

          {/* Main Cards Area */}
          <section className="pv2-cards-area">
            {filtered.map(promo => (
              <a
                key={promo.id}
                className="pv2-banner-card"
                href={promo.action === 'apk' ? APK_URL : WHATSAPP_URL}
                {...(promo.action === 'apk'
                  ? { download: true }
                  : { target: '_blank', rel: 'noopener noreferrer' }
                )}
                aria-label={promo.title}
              >
                <img src={promo.img} alt={promo.title} className="pv2-banner-img" />
              </a>
            ))}
            {filtered.length === 0 && (
              <div className="pv2-empty">
                <i className="bi bi-inbox pv2-empty-icon"></i>
                <p>No promotions in this category.</p>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ══ UNCLAIMED TAB ══ */}
      {topTab === 'Unclaimed' && (
        <div className="pv2-empty-state">
          <div className="pv2-empty-box-icon">
            <i className="bi bi-box-seam"></i>
          </div>
          <p className="pv2-empty-text">
            No content yet <i className="bi bi-arrow-clockwise"></i>
          </p>
        </div>
      )}

      {/* ══ MISSION TAB ══ */}
      {topTab === 'Mission' && (
        <div className="pv2-mission">
          {/* Lightning points */}
          <div className="pv2-mission-points">
            <i className="bi bi-lightning-charge-fill" style={{ color: '#39ff14' }}></i>
            <span>0</span>
            <span className="pv2-mission-details" onClick={() => toast.error('Under maintenance!')}>Details &gt;</span>
          </div>
          {/* Chest progress */}
          <div className="pv2-chest-row">
            {[1, 2, 3, 4].map((n, i) => (
              <div key={n} className="pv2-chest-item">
                <div className={`pv2-chest-box${i === 0 ? ' unlocked' : ''}`}>
                  <i className="bi bi-archive-fill"></i>
                  <span className="pv2-chest-num">{n}</span>
                </div>
                <div className="pv2-chest-cost">
                  <i className="bi bi-lightning-charge-fill" style={{ color: '#39ff14', fontSize: 10 }}></i>
                  -{[100, 300, 500, 1000][i]}
                </div>
                {i < 3 && <div className="pv2-chest-arrow">›</div>}
              </div>
            ))}
          </div>
          {/* Sub tabs */}
          <div className="pv2-mission-subtabs">
            {['Newplayer', 'Weekly Mission'].map(t => (
              <button
                key={t}
                className={`pv2-mission-subtab${missionTab === t ? ' active' : ''}`}
                onClick={() => setMissionTab(t)}
              >
                {t}
              </button>
            ))}
            <button className="pv2-mission-refresh" onClick={() => toast.error('Under maintenance!')}>
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>
          {/* Task list */}
          <div className="pv2-mission-tasks">
            {MISSIONS.map(m => (
              <div key={m.id} className="pv2-task-row">
                <div className="pv2-task-left">
                  <i className={`bi ${m.icon} pv2-task-icon`}></i>
                  <div>
                    <div className="pv2-task-title">{m.title}</div>
                    <div className="pv2-task-reward">
                      <span className="pv2-rs-badge">Rs</span>
                      {m.reward}
                    </div>
                  </div>
                </div>
                <button
                  className="pv2-task-go"
                  onClick={() => toast.error('Under maintenance!')}
                >
                  Go
                </button>
              </div>
            ))}
          </div>
          <p className="pv2-mission-note">
            The final interpretation of this event belongs to the platform. For more details, please refer to Event Rules.
          </p>
        </div>
      )}

      {/* ══ VIP TAB ══ */}
      {topTab === 'VIP' && (
        <div className="pv2-empty-state">
          <div className="pv2-empty-box-icon">
            <i className="bi bi-crown-fill" style={{ color: '#39ff14', fontSize: 44 }}></i>
          </div>
          <p className="pv2-empty-text">VIP promotions coming soon</p>
        </div>
      )}

      {/* ══ HISTORY TAB ══ */}
      {topTab === 'History' && (
        <div className="pv2-empty-state">
          <div className="pv2-empty-box-icon">
            <i className="bi bi-box-seam"></i>
          </div>
          <p className="pv2-empty-text">
            No content yet <i className="bi bi-arrow-clockwise"></i>
          </p>
        </div>
      )}

      {/* ══ BONUS REDEMPTION MODAL ══ */}
      {modal && (
        <div className="pv2-modal-backdrop" onClick={() => setModal(null)}>
          <div className="pv2-modal" onClick={e => e.stopPropagation()}>
            <div className="pv2-modal-gift">
              <i className="bi bi-gift-fill pv2-modal-gift-icon"></i>
            </div>
            <h3 className="pv2-modal-title">Bonus<br />Redemption...</h3>
            <p className="pv2-modal-maxbonus">
              Max bonus <span className="pv2-modal-rs">Rs</span> <strong>99,999</strong>
            </p>
            <div className="pv2-modal-input-row">
              <i className="bi bi-ticket-perforated pv2-modal-ticket-icon"></i>
              <input
                className="pv2-modal-input"
                placeholder="The redemption code is co..."
                value={redeemCode}
                onChange={e => setRedeemCode(e.target.value)}
                autoComplete="off"
              />
              <button
                className="pv2-modal-paste"
                onClick={() => toast.error('Under maintenance!')}
              >
                Paste
              </button>
            </div>
            <button className="pv2-modal-redeem-btn" onClick={handleRedeem}>
              Redeem Bonus
            </button>
            <button className="pv2-modal-rules" onClick={() => toast.error('Under maintenance!')}>
              Event Rules
            </button>
          </div>
          <button className="pv2-modal-close" onClick={() => setModal(null)}>
            <i className="bi bi-x-circle-fill"></i>
          </button>
        </div>
      )}
    </main>
  )
}
