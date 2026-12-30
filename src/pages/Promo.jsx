import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import useInstallPrompt from '../hooks/useInstallPrompt'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/* ── Unclaimed Bonuses Tab ── */
function UnclaimedTab() {
  const { token, refreshBalance, refreshUnclaimed } = useAuth()
  const [bonuses,  setBonuses]  = useState([])
  const [refBonuses, setRefBonuses] = useState([])
  const [busy,     setBusy]     = useState(true)
  const [claiming, setClaiming] = useState(null)

  const load = async () => {
    if (!token) { setBusy(false); return }
    setBusy(true)
    try {
      const [b1, b2] = await Promise.all([
        fetch(`${API}/api/bonuses/my`,           { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${API}/api/referral-bonuses/my`,  { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ])
      setBonuses(b1.bonuses   || [])
      setRefBonuses(b2.claims || [])
    } catch {
      setBonuses([]); setRefBonuses([])
    } finally { setBusy(false) }
  }
  useEffect(() => { load() }, [token]) // eslint-disable-line

  /* claim regular bonus */
  const claimBonus = async (bonus) => {
    if (!token) { toast.error('Please login to claim bonuses'); return }
    setClaiming(bonus._id)
    try {
      const res = await fetch(`${API}/api/bonuses/${bonus._id}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(d.message || 'Bonus claimed! 🎉')
      refreshBalance()
      refreshUnclaimed()
      load()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setClaiming(null) }
  }

  /* claim referral deposit bonus */
  const claimRefBonus = async (rc) => {
    setClaiming(rc._id)
    try {
      const res = await fetch(`${API}/api/referral-bonuses/${rc._id}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(d.message || 'Referral bonus claimed! 🎉')
      refreshBalance()
      refreshUnclaimed()
      load()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setClaiming(null) }
  }

  if (!token) return (
    <div className="pv2-empty-state">
      <div className="pv2-empty-box-icon"><i className="bi bi-lock-fill"></i></div>
      <p className="pv2-empty-text">Please login to see your bonuses</p>
    </div>
  )

  if (busy) return (
    <div className="pv2-empty-state">
      <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize: 32, color: '#39ff14' }}></i>
    </div>
  )

  const available    = bonuses.filter(b => !b._claimed)
  const claimed      = bonuses.filter(b => b._claimed)

  // invite = jab dost register kare, deposit = jab dost deposit kare
  const inviteUnclaimed  = refBonuses.filter(r => r.status === 'unclaimed' && r.bonusType === 'invite')
  const depositUnclaimed = refBonuses.filter(r => r.status === 'unclaimed' && r.bonusType !== 'invite')
  const refUnclaimed     = refBonuses.filter(r => r.status === 'unclaimed')
  const refClaimed       = refBonuses.filter(r => r.status === 'claimed')
  const hasAnything      = available.length || claimed.length || refUnclaimed.length || refClaimed.length

  if (!hasAnything) return (
    <div className="pv2-empty-state">
      <div className="pv2-empty-box-icon"><i className="bi bi-gift"></i></div>
      <p className="pv2-empty-text">No bonuses available right now</p>
    </div>
  )

  // Helper: render one referral bonus card (unclaimed)
  const RefCard = ({ rc }) => {
    const isInvite = rc.bonusType === 'invite'
    const color    = isInvite ? '#39ff14' : '#a78bfa'
    const gradient = isInvite
      ? 'linear-gradient(135deg,#39ff14,#22c55e)'
      : 'linear-gradient(135deg,#a78bfa,#6d28d9)'
    return (
      <div className="unclaimed-card" style={{ borderColor: `${color}30`, background: `${color}08` }}>
        <div className="unclaimed-icon-wrap" style={{ background: `${color}20`, borderColor: `${color}40`, color }}>
          <i className={`bi ${isInvite ? 'bi-person-check-fill' : 'bi-person-plus-fill'}`}></i>
        </div>
        <div className="unclaimed-info">
          <div className="unclaimed-title" style={{ color }}>
            {isInvite ? 'Invite Bonus' : 'Referral Deposit Bonus'}
          </div>
          <div className="unclaimed-desc" style={{ color: '#888' }}>
            <i className="bi bi-person-fill" style={{ marginRight: 4 }}></i>
            {rc.referredUser?.username || 'Friend'}
            {isInvite ? ' ne register kiya' : ' ne deposit kiya'}
          </div>
          <div className="unclaimed-amount" style={{ color }}>
            {rc.showMin > 0 || rc.showMax > 0
              ? `PKR ${rc.showMin.toLocaleString()} – ${rc.showMax.toLocaleString()}`
              : `PKR ${rc.bonusAmount.toLocaleString()}`}
          </div>
          {!isInvite && rc.depositAmount > 0 && (
            <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
              Friend deposit: PKR {rc.depositAmount.toLocaleString()}
            </div>
          )}
        </div>
        <button
          className="unclaimed-claim-btn"
          style={{ background: gradient }}
          disabled={claiming === rc._id}
          onClick={() => claimRefBonus(rc)}
        >
          {claiming === rc._id
            ? <i className="bi bi-arrow-repeat adm-spin"></i>
            : 'Claim'}
        </button>
      </div>
    )
  }

  return (
    <div className="unclaimed-wrap">

      {/* ── Invite bonuses (register karne par) ── */}
      {inviteUnclaimed.length > 0 && (
        <>
          <div className="unclaimed-section-title">
            <i className="bi bi-person-check-fill" style={{ color: '#39ff14' }}></i> Invite Bonus
          </div>
          {inviteUnclaimed.map(rc => <RefCard key={rc._id} rc={rc} />)}
        </>
      )}

      {/* ── Deposit bonuses (deposit karne par) ── */}
      {depositUnclaimed.length > 0 && (
        <>
          <div className="unclaimed-section-title">
            <i className="bi bi-person-plus-fill" style={{ color: '#a78bfa' }}></i> Referral Deposit Bonus
          </div>
          {depositUnclaimed.map(rc => <RefCard key={rc._id} rc={rc} />)}
        </>
      )}

      {/* ── Regular bonuses (available) ── */}
      {available.length > 0 && (
        <>
          <div className="unclaimed-section-title">
            <i className="bi bi-gift-fill" style={{ color: '#39ff14' }}></i> Available Bonuses
          </div>
          {available.map(b => (
            <div key={b._id} className="unclaimed-card">
              <div className="unclaimed-icon-wrap">
                <i className="bi bi-gift-fill"></i>
              </div>
              <div className="unclaimed-info">
                <div className="unclaimed-title">{b.title}</div>
                {b.description && <div className="unclaimed-desc">{b.description}</div>}
                <div className="unclaimed-amount">
                  PKR {b.amount.toLocaleString()}
                </div>
                {b.requiredDeposit > 0 && (
                  <div className="unclaimed-req">
                    <i className="bi bi-info-circle"></i>
                    Min deposit: PKR {b.requiredDeposit.toLocaleString()}
                  </div>
                )}
                {b.expiresAt && (
                  <div className="unclaimed-expiry">
                    <i className="bi bi-clock"></i>
                    Expires: {new Date(b.expiresAt).toLocaleDateString('en-PK')}
                  </div>
                )}
              </div>
              <button
                className="unclaimed-claim-btn"
                disabled={claiming === b._id}
                onClick={() => claimBonus(b)}
              >
                {claiming === b._id
                  ? <i className="bi bi-arrow-repeat adm-spin"></i>
                  : 'Claim'}
              </button>
            </div>
          ))}
        </>
      )}

      {/* ── Referral bonuses (claimed) ── */}
      {refClaimed.length > 0 && (
        <>
          <div className="unclaimed-section-title" style={{ marginTop: 20 }}>
            <i className="bi bi-check-circle-fill" style={{ color: '#a78bfa' }}></i> Referral Bonus — Claimed
          </div>
          {refClaimed.map(rc => (
            <div key={rc._id} className="unclaimed-card unclaimed-card--done">
              <div className="unclaimed-icon-wrap unclaimed-icon-done" style={{ background: '#a78bfa20', borderColor: '#a78bfa40', color: '#a78bfa' }}>
                <i className="bi bi-check-lg"></i>
              </div>
              <div className="unclaimed-info">
                <div className="unclaimed-title">
                  {rc.bonusType === 'invite' ? 'Invite Bonus' : 'Referral Deposit Bonus'} — {rc.referredUser?.username || 'Friend'}
                </div>
                <div className="unclaimed-amount" style={{ color: '#555' }}>
                  PKR {rc.bonusAmount.toLocaleString()} — Claimed ✓
                </div>
              </div>
              <button className="unclaimed-claim-btn unclaimed-btn-done" disabled>✓</button>
            </div>
          ))}
        </>
      )}

      {/* ── Regular bonuses (claimed) ── */}
      {claimed.length > 0 && (
        <>
          <div className="unclaimed-section-title" style={{ marginTop: 20 }}>
            <i className="bi bi-check-circle-fill" style={{ color: '#39ff14' }}></i> Claimed
          </div>
          {claimed.map(b => (
            <div key={b._id} className="unclaimed-card unclaimed-card--done">
              <div className="unclaimed-icon-wrap unclaimed-icon-done">
                <i className="bi bi-check-lg"></i>
              </div>
              <div className="unclaimed-info">
                <div className="unclaimed-title">{b.title}</div>
                <div className="unclaimed-amount" style={{ color: '#555' }}>
                  PKR {b.amount.toLocaleString()} — Claimed
                </div>
              </div>
              <button className="unclaimed-claim-btn unclaimed-btn-done" disabled>✓</button>
            </div>
          ))}
        </>
      )}

    </div>
  )
}

/* ── History Tab ── */
function HistoryTab() {
  const { token } = useAuth()
  const [items, setItems]   = useState([])
  const [busy,  setBusy]    = useState(true)

  useEffect(() => {
    if (!token) { setBusy(false); return }
    setBusy(true)
    fetch(`${API}/api/users/transactions?type=bonus&limit=50`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .catch(() => setItems([]))
      .finally(() => setBusy(false))
  }, [token]) // eslint-disable-line

  if (!token) return (
    <div className="pv2-empty-state">
      <div className="pv2-empty-box-icon"><i className="bi bi-lock-fill"></i></div>
      <p className="pv2-empty-text">Please login to view history</p>
    </div>
  )

  if (busy) return (
    <div className="pv2-empty-state">
      <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:32, color:'#39ff14' }}></i>
    </div>
  )

  if (items.length === 0) return (
    <div className="pv2-empty-state">
      <div className="pv2-empty-box-icon"><i className="bi bi-clock-history"></i></div>
      <p className="pv2-empty-text">No bonus history yet</p>
    </div>
  )

  return (
    <div className="unclaimed-wrap">
      <div className="unclaimed-section-title">
        <i className="bi bi-clock-history" style={{ color:'#39ff14' }}></i> Bonus History
      </div>
      {items.map(tx => (
        <div key={tx._id} className="unclaimed-card unclaimed-card--done">
          <div className="unclaimed-icon-wrap" style={{ background:'#ffd70015', borderColor:'#ffd70030', color:'#ffd700' }}>
            <i className="bi bi-trophy-fill"></i>
          </div>
          <div className="unclaimed-info">
            <div className="unclaimed-title">{tx.adminNote?.replace('Bonus: ','') || 'Bonus'}</div>
            <div style={{ fontSize:11, color:'#666', marginTop:2 }}>
              {new Date(tx.createdAt).toLocaleString('en-PK', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', hour12:true })}
            </div>
          </div>
          <div style={{ color:'#39ff14', fontWeight:800, fontSize:14, whiteSpace:'nowrap' }}>
            + PKR {tx.amount.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Mission Tab ── */
function MissionTab() {
  const { token, refreshBalance } = useAuth()
  const navigate  = useNavigate()
  const [missions, setMissions] = useState(null)
  const [cfg,      setCfg]      = useState(null)
  const [busy,     setBusy]     = useState(true)
  const [claiming, setClaiming] = useState(null)

  // Detect PWA standalone mode (app installed)
  const isAppInstalled = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith('android-app://')

  const load = async () => {
    setBusy(true)
    try {
      const cfgRes = await fetch(`${API}/api/site-settings`)
      const cfgD   = await cfgRes.json()
      if (cfgD.success) setCfg(cfgD.settings)

      if (token) {
        const mRes = await fetch(`${API}/api/missions/status`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const mD = await mRes.json()
        if (mD.success) setMissions(mD.missions)
      }
    } catch {}
    finally { setBusy(false) }
  }

  useEffect(() => { load() }, [token]) // eslint-disable-line

  const claim = async (type) => {
    if (!token) { navigate('/User/Register'); return }
    setClaiming(type)
    try {
      const res = await fetch(`${API}/api/missions/claim/${type}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(d.message || 'Bonus claimed! 🎉')
      await refreshBalance()
      load()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setClaiming(null) }
  }

  if (busy) return (
    <div className="pv2-empty-state">
      <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:32, color:'#39ff14' }}></i>
    </div>
  )

  const appInstalled = isAppInstalled()
  const tasks = []

  if (cfg?.signupBonusEnabled) {
    const m = missions?.signup
    tasks.push({
      id:       'signup',
      icon:     'bi-person-plus-fill',
      title:    'Sign up an account',
      reward:   `PKR ${Number(cfg.signupBonusShowMin||0).toLocaleString()} – ${Number(cfg.signupBonusShowMax||0).toLocaleString()}`,
      claimed:  m?.claimed ?? false,
      canClaim: !!(m?.canClaim) && !!token,
      isGuest:  !token,
      lockMsg:  null,
    })
  }

  if (cfg?.firstDepositBonusEnabled) {
    const m = missions?.firstDeposit
    tasks.push({
      id:       'firstDeposit',
      icon:     'bi-phone-fill',
      title:    'Login to the APP (Install App)',
      reward:   `PKR ${Number(cfg.firstDepositBonusShowMin||0).toLocaleString()} – ${Number(cfg.firstDepositBonusShowMax||0).toLocaleString()}`,
      claimed:  m?.claimed ?? false,
      canClaim: !!(m?.canClaim) && !!token && appInstalled,
      isGuest:  !token,
      lockMsg:  (token && !appInstalled && !(m?.claimed)) ? 'Install the app to claim' : null,
    })
  }

  return (
    <div className="pv2-mission">
      <div className="pv2-mission-tasks">
        {tasks.length === 0 ? (
          <div className="pv2-empty-state">
            <div className="pv2-empty-box-icon"><i className="bi bi-trophy"></i></div>
            <p className="pv2-empty-text">No missions available right now</p>
          </div>
        ) : tasks.map(m => (
          <div key={m.id} className={`pv2-task-row${m.claimed ? ' pv2-task-claimed' : ''}`}>
            <div className="pv2-task-left">
              <div className={`pv2-task-icon-wrap${m.claimed ? ' pv2-icon-done' : ''}`}>
                <i className={`bi ${m.claimed ? 'bi-check-lg' : m.icon} pv2-task-icon`}></i>
              </div>
              <div>
                <div className="pv2-task-title">{m.title}</div>
                <div className="pv2-task-reward">
                  <span className="pv2-rs-badge">Rs</span>
                  {m.reward}
                </div>
                {m.claimed && (
                  <div style={{ fontSize:11, color:'#39ff14', marginTop:3 }}>
                    <i className="bi bi-check-circle-fill" style={{ marginRight:4 }}></i>Claimed ✓
                  </div>
                )}
                {m.lockMsg && (
                  <div style={{ fontSize:11, color:'#ffd700', marginTop:3 }}>
                    <i className="bi bi-lock-fill" style={{ marginRight:4 }}></i>{m.lockMsg}
                  </div>
                )}
              </div>
            </div>

            {m.claimed ? (
              <button className="pv2-task-go pv2-task-go--done" disabled>✓</button>
            ) : m.isGuest ? (
              <button className="pv2-task-go" onClick={() => navigate('/User/Register')}>Go</button>
            ) : m.canClaim ? (
              <button className="pv2-task-go" disabled={claiming === m.id}
                onClick={() => claim(m.id)}>
                {claiming === m.id ? <i className="bi bi-arrow-repeat adm-spin"></i> : 'Claim'}
              </button>
            ) : m.lockMsg ? (
              <button className="pv2-task-go pv2-task-go--pending" disabled>
                <i className="bi bi-lock-fill"></i>
              </button>
            ) : (
              <button className="pv2-task-go pv2-task-go--pending" disabled>Pending</button>
            )}
          </div>
        ))}
      </div>
      <p className="pv2-mission-note">
        Sign up bonus: register karo phir Mission tab se Claim karo.<br/>
        App install bonus: app install (Add to Home Screen) karo phir Claim karo.
      </p>
    </div>
  )
}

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

// ── Top tabs
const TOP_TABS = ['Event', 'Unclaimed', 'Mission', 'VIP', 'History']

// ── Mission tasks
const MISSIONS = [
  { id: 2, icon: 'bi-phone-fill',     title: 'Login to the APP (First deposit)',   reward: 'Rs 100.00–999.00' },
  { id: 3, icon: 'bi-person-plus-fill', title: 'Sign up an account',              reward: 'Rs 20.00–999.00' },
]

export default function Promo() {
  const [topTab, setTopTab]         = useState(() => sessionStorage.getItem('promoTab') || 'Event')
  const [modal, setModal]           = useState(null)
  const [redeemCode, setRedeemCode] = useState('')
  const [missionTab, setMissionTab] = useState('Newplayer')
  const [vipLevel, setVipLevel]     = useState(() => parseInt(sessionStorage.getItem('vipLevel') || '15', 10))
  const { prompt, triggerInstall }  = useInstallPrompt()

  // DB banners for Event tab
  const [promos,     setPromos]     = useState([])
  const [promosBusy, setPromosBusy] = useState(true)

  const handleApkClick = async (e) => {
    e.preventDefault()
    if (prompt) {
      await triggerInstall()
    } else {
      toast('To install: tap Share → Add to Home Screen', { icon: '📲', duration: 4000 })
    }
  }

  const changeTab = (t) => { sessionStorage.setItem('promoTab', t); setTopTab(t) }
  const changeVip = (v) => { sessionStorage.setItem('vipLevel', v); setVipLevel(v) }

  useEffect(() => {
    setPromosBusy(true)
    fetch(`${API}/api/banners`)
      .then(r => r.json())
      .then(d => setPromos(d.banners || []))
      .catch(() => setPromos([]))
      .finally(() => setPromosBusy(false))
  }, []) // eslint-disable-line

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
        <div className="pv2-event-wrap">
          {promosBusy ? (
            <div className="pv2-empty-state">
              <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:32, color:'#39ff14' }}></i>
            </div>
          ) : promos.length === 0 ? (
            <div className="pv2-empty-state">
              <div className="pv2-empty-box-icon"><i className="bi bi-megaphone"></i></div>
              <p className="pv2-empty-text">No promotions available right now.</p>
            </div>
          ) : (
            <section className="pv2-cards-area">
              {promos.map((promo) => (
                <div
                  key={promo._id}
                  className="pv2-banner-card"
                  style={{ cursor: promo.link ? 'pointer' : 'default' }}
                  onClick={() => promo.link && window.open(promo.link, '_blank', 'noopener,noreferrer')}
                >
                  <img src={promo.imageUrl} alt={promo.title || 'Promo'} className="pv2-banner-img"
                    onError={e => { e.target.style.display='none' }} />
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      {/* ══ UNCLAIMED TAB ══ */}
      {topTab === 'Unclaimed' && (
        <UnclaimedTab />
      )}

      {/* ══ MISSION TAB ══ */}
      {topTab === 'Mission' && (
        <MissionTab />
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


              </div>
            </div>

          </div>
        )
      })()}

      {/* ══ HISTORY TAB ══ */}
      {topTab === 'History' && (
        <HistoryTab />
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
