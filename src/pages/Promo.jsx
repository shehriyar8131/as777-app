import { useState } from 'react'
import toast from 'react-hot-toast'
import { APK_URL, WHATSAPP_URL } from '../config'

// ── VIP badge images (vip-0.png … vip-15.png)
import vip0  from '../assets/vip-0.png'
import vip1  from '../assets/vip-1.png'
import vip2  from '../assets/vip-2.png'
import vip3  from '../assets/vip-3.png'
import vip4  from '../assets/vip-4.png'
import vip5  from '../assets/vip-5.png'
import vip6  from '../assets/vip-6.png'
import vip7  from '../assets/vip-7.png'
import vip8  from '../assets/vip-8.png'
import vip9  from '../assets/vip-9.png'
import vip10 from '../assets/vip-10.png'
import vip11 from '../assets/vip-11.png'
import vip12 from '../assets/vip-12.png'
import vip13 from '../assets/vip-13.png'
import vip14 from '../assets/vip-14.png'
import vip15 from '../assets/vip-15.png'

const VIP_IMGS = [vip0,vip1,vip2,vip3,vip4,vip5,vip6,vip7,vip8,vip9,vip10,vip11,vip12,vip13,vip14,vip15]

// VIP data: deposit req to reach, bet req to reach, daily/weekly/monthly salary, next-level bonus
const VIP_DATA = [
  { level:0,  deposit:0,          bet:0,           daily:0,       weekly:0,        monthly:0,        bonus:0          },
  { level:1,  deposit:500,        bet:1000,        daily:19,      weekly:99,       monthly:199,      bonus:999        },
  { level:2,  deposit:2000,       bet:5000,        daily:49,      weekly:299,      monthly:599,      bonus:2999       },
  { level:3,  deposit:5000,       bet:15000,       daily:99,      weekly:699,      monthly:1399,     bonus:5999       },
  { level:4,  deposit:10000,      bet:30000,       daily:199,     weekly:1399,     monthly:2799,     bonus:9999       },
  { level:5,  deposit:30000,      bet:100000,      daily:499,     weekly:3499,     monthly:6999,     bonus:19999      },
  { level:6,  deposit:70000,      bet:250000,      daily:999,     weekly:6999,     monthly:13999,    bonus:39999      },
  { level:7,  deposit:150000,     bet:500000,      daily:1999,    weekly:13999,    monthly:27999,    bonus:79999      },
  { level:8,  deposit:300000,     bet:1000000,     daily:3999,    weekly:27999,    monthly:55999,    bonus:149999     },
  { level:9,  deposit:700000,     bet:2500000,     daily:7999,    weekly:55999,    monthly:111999,   bonus:299999     },
  { level:10, deposit:1500000,    bet:5000000,     daily:9999,    weekly:69999,    monthly:139999,   bonus:499999     },
  { level:11, deposit:3000000,    bet:10000000,    daily:11999,   weekly:83999,    monthly:167999,   bonus:599999     },
  { level:12, deposit:5000000,    bet:20000000,    daily:13999,   weekly:97999,    monthly:195999,   bonus:699999     },
  { level:13, deposit:10000000,   bet:50000000,    daily:15999,   weekly:111999,   monthly:223999,   bonus:799999     },
  { level:14, deposit:30000000,   bet:100000000,   daily:17999,   weekly:125999,   monthly:251999,   bonus:899999     },
  { level:15, deposit:100000000,  bet:500000000,   daily:19999,   weekly:199999,   monthly:299999,   bonus:999999     },
]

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
  const [topTab, setTopTab]         = useState(() => sessionStorage.getItem('promoTab') || 'Event')
  const [sidecat, setSidecat]       = useState('all')
  const [modal, setModal]           = useState(null)
  const [redeemCode, setRedeemCode] = useState('')
  const [missionTab, setMissionTab] = useState('Newplayer')
  const [vipLevel, setVipLevel]     = useState(() => parseInt(sessionStorage.getItem('vipLevel') || '15', 10))

  // persist tab & vipLevel across refresh
  const changeTab = (t) => { sessionStorage.setItem('promoTab', t); setTopTab(t) }
  const changeVip = (v) => { sessionStorage.setItem('vipLevel', v); setVipLevel(v) }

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
            onClick={() => changeTab(t)}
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
      {topTab === 'VIP' && (() => {
        const cur  = VIP_DATA[vipLevel]
        const next = VIP_DATA[Math.min(vipLevel + 1, 15)]
        const fmt  = n => n.toLocaleString()
        return (
          <div className="vip-tab">

            {/* ── Level selector row ── */}
            <div className="vip-level-scroll">
              {VIP_DATA.map(v => (
                <button
                  key={v.level}
                  className={`vip-level-btn${vipLevel === v.level ? ' active' : ''}`}
                  onClick={() => changeVip(v.level)}
                >
                  VIP{v.level}
                </button>
              ))}
            </div>

            {/* ── Banner card ── */}
            <div className="vip-banner-card">
              {vipLevel < 15 && (
                <div className="vip-banner-lock">
                  <i className="bi bi-lock-fill"></i> To be unlocked
                </div>
              )}
              <div className="vip-banner-inner">
                <div className="vip-banner-left">
                  <div className="vip-banner-title">VIP {vipLevel}</div>
                  {vipLevel < 15 && (
                    <div className="vip-banner-next">VIP {vipLevel + 1}</div>
                  )}
                  <div className="vip-banner-req">
                    {vipLevel < 15
                      ? `Deposit ${fmt(next.deposit)} and bet ${fmt(next.bet)}\nafter level up`
                      : 'Maximum VIP level reached'}
                  </div>
                </div>
                <div className="vip-banner-badge">
                  <img src={VIP_IMGS[vipLevel]} alt={`VIP ${vipLevel}`} />
                </div>
              </div>

              {/* prev / next arrows */}
              {vipLevel > 0 && (
                <button className="vip-arrow vip-arrow-left" onClick={() => changeVip(vipLevel - 1)}>
                  <i className="bi bi-chevron-left"></i>
                </button>
              )}
              {vipLevel < 15 && (
                <button className="vip-arrow vip-arrow-right" onClick={() => changeVip(vipLevel + 1)}>
                  <i className="bi bi-chevron-right"></i>
                </button>
              )}
            </div>

            {/* ── Benefits info bar ── */}
            <div className="vip-benefits-bar">
              <span className="vip-benefits-text">
                Level up to V{vipLevel} to enjoy the following benefits
              </span>
              <span className="vip-benefits-link" onClick={() => toast.error('Under maintenance!')}>
                All privileges &gt;
              </span>
            </div>
            <div className="vip-benefits-icons">
              {[
                { icon: 'bi-calendar-event', label: 'Daily salary' },
                { icon: 'bi-calendar-week',  label: 'Weekly salary' },
                { icon: 'bi-calendar-month', label: 'Monthly salary' },
                { icon: 'bi-trophy-fill',    label: 'Next level bonus' },
                { icon: 'bi-gem',            label: 'VIP Privilege' },
              ].map((b, i) => (
                <div key={i} className="vip-benefit-item">
                  <div className="vip-benefit-icon-box">
                    <i className={`bi ${b.icon}`}></i>
                  </div>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>

            {/* ── Reward table ── */}
            <div className="vip-reward-section">
              <div className="vip-section-title">
                V{vipLevel} reward <i className="bi bi-question-circle" style={{fontSize:13, color:'#666', cursor:'pointer'}} onClick={() => toast.error('Under maintenance!')}></i>
              </div>
              {[
                { icon: 'bi-calendar-event', label: 'Daily salary',    sub: `Daily deposit  ${fmt(cur.deposit)}`,                        val: cur.daily   },
                { icon: 'bi-calendar-week',  label: 'Weekly salary',   sub: null,                                                         val: cur.weekly  },
                { icon: 'bi-calendar-month', label: 'Monthly salary',  sub: null,                                                         val: cur.monthly },
                { icon: 'bi-trophy-fill',    label: 'Next level bonus',sub: vipLevel < 15 ? `Deposit ${fmt(next.deposit)} and bet ${fmt(next.bet)}\nafter level up` : null, val: cur.bonus },
              ].map((row, i) => (
                <div key={i} className="vip-reward-row">
                  <div className="vip-reward-left">
                    <div className="vip-reward-icon-box">
                      <i className={`bi ${row.icon}`}></i>
                    </div>
                    <div>
                      <div className="vip-reward-label">{row.label} <span className="vip-reward-val">+{fmt(row.val)}.00</span></div>
                      {row.sub && <div className="vip-reward-sub">{row.sub}</div>}
                    </div>
                  </div>
                  <button className="vip-deposit-btn" onClick={() => toast.error('Under maintenance!')}>Deposit</button>
                </div>
              ))}
            </div>

            {/* ── Benefits comparison ── */}
            <div className="vip-compare-section">
              <div className="vip-section-title">Benefits comparison</div>
              <div className="vip-compare-row">
                {/* prev arrow */}
                {vipLevel > 0 && (
                  <button className="vip-compare-arrow" onClick={() => changeVip(vipLevel - 1)}>
                    <i className="bi bi-chevron-left"></i>
                  </button>
                )}

                {/* current VIP card */}
                <div className="vip-compare-card">
                  <div className="vip-compare-card-head">
                    <img src={VIP_IMGS[vipLevel]} alt={`VIP ${vipLevel}`} className="vip-compare-badge" />
                    <span>VIP{vipLevel}</span>
                  </div>
                  <div className="vip-compare-item"><span>Daily salary</span><span>{fmt(cur.daily)}.00</span></div>
                  <div className="vip-compare-item"><span>Weekly salary</span><span>{fmt(cur.weekly)}.00</span></div>
                  <div className="vip-compare-item"><span>Monthly salary</span><span>{fmt(cur.monthly)}.00</span></div>
                  <div className="vip-compare-item"><span>Next level bonus</span><span>{fmt(cur.bonus)}.00</span></div>
                </div>

                {/* next VIP card (highlighted) */}
                {vipLevel < 15 && (
                  <div className="vip-compare-card vip-compare-card--next">
                    <div className="vip-compare-upgrade-arrow">
                      <i className="bi bi-arrow-up-circle-fill"></i>
                    </div>
                    <div className="vip-compare-card-head">
                      <img src={VIP_IMGS[vipLevel + 1]} alt={`VIP ${vipLevel + 1}`} className="vip-compare-badge" />
                      <span>VIP{vipLevel + 1}</span>
                    </div>
                    <div className="vip-compare-item highlight"><span>Daily salary</span><span>{fmt(next.daily)}.00</span></div>
                    <div className="vip-compare-item highlight"><span>Weekly salary</span><span>{fmt(next.weekly)}.00</span></div>
                    <div className="vip-compare-item highlight"><span>Monthly salary</span><span>{fmt(next.monthly)}.00</span></div>
                    <div className="vip-compare-item highlight"><span>Next level bonus</span><span>{fmt(next.bonus)}.00</span></div>
                  </div>
                )}

                {/* next arrow */}
                {vipLevel < 15 && (
                  <button className="vip-compare-arrow" onClick={() => changeVip(vipLevel + 1)}>
                    <i className="bi bi-chevron-right"></i>
                  </button>
                )}
              </div>
            </div>

          </div>
        )
      })()}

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
