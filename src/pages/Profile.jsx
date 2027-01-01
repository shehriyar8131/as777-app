import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const menuGroup1 = [
  { icon: 'bi-camera-reels-fill',         label: 'My Records',          sub: 'Details, records, reports, recover balance', color: '#e63946', route: '/User/Records' },
  { icon: 'bi-credit-card-2-front-fill',  label: 'Manage withdrawal',   sub: 'Withdraw, accounts & withdrawal password', color: '#e63946', route: '/User/WithdrawMain' },
]
const menuGroup2 = [
  { icon: 'bi-person-plus-fill',    label: 'Invite',          route: '/Invite/Users', right: 'Get Rs 600', color: '#39ff14' },
  { icon: 'bi-compass-fill',        label: 'Discover',        route: '/Home',         right: 'Explore games, promos & live events', color: '#5bc8f5' },
  { icon: 'bi-person-badge-fill',   label: 'Profile',         route: '/User/Account', right: 'Username, UID, creation date & password', color: '#a78bfa' },
  { icon: 'bi-shield-fill-check',   label: 'Security Center', right: 'Withdrawal password & account safety', color: '#ffd700', route: '/User/WithdrawMain' },
  { icon: 'bi-question-circle-fill',label: 'FAQ',             modal: 'faq',           color: '#5bc8f5' },
  { icon: 'bi-pencil-square',       label: 'Reward Feedback', modal: 'feedback',      color: '#ffa500' },
  { icon: 'bi-globe2',              label: 'Language',        right: 'English',       color: '#5bc8f5', modal: 'language' },
]

const FAQS = [
  {
    q: 'How do I deposit money?',
    a: 'Open Deposit from the home screen or profile, choose your payment method (JazzCash / Easypaisa / Bank), enter the amount, transfer the money and submit the reference. Your deposit is approved by our team, usually within a few minutes.',
  },
  {
    q: 'How long does a withdrawal take?',
    a: 'Withdrawals are reviewed by our team and are normally processed within a few minutes to a few hours. You can track the status (pending / approved / rejected) in Profile → My Records → Withdrawals.',
  },
  {
    q: 'What is the withdrawal password?',
    a: 'The withdrawal password is a 6-digit PIN that protects your funds. You must set it before your first withdrawal. You can change it anytime from Profile → Manage withdrawal → Withdrawal Password. Keep it private — never share it with anyone.',
  },
  {
    q: 'I forgot my withdrawal password. What should I do?',
    a: 'Contact support with your username and registered WhatsApp number. After verifying your identity our team will reset your withdrawal password so you can set a new one.',
  },
  {
    q: 'How do bonuses and referral rewards work?',
    a: 'Invite friends using your referral link from the Invite page. You earn referral bonuses when your invitees register and make deposits. Bonuses appear as unclaimed rewards — claim them from the Promo / Mission tabs before they expire.',
  },
  {
    q: 'Minimum withdrawal amount?',
    a: 'The minimum withdrawal is Rs 100 per request. Make sure you have added a receiving account (JazzCash, Easypaisa or Bank) before requesting a withdrawal.',
  },
  {
    q: 'How do I change my login password?',
    a: 'Go to Profile → Profile (Account Details) and use the Change Password form. You will need your current password to set a new one.',
  },
]

export default function Profile() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()

  const [modal,        setModal]        = useState(null)      // 'faq' | 'feedback' | 'language'
  const [openFaq,      setOpenFaq]      = useState(0)
  const [fbText,       setFbText]       = useState('')
  const [fbBusy,       setFbBusy]       = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/', { replace: true })
  }

  const openModal = (key) => {
    if (key === 'language') {
      toast('English is the only supported language', { icon: '🌐' })
      return
    }
    setModal(key)
    setFbText('')
  }

  const submitFeedback = async () => {
    if (!user || !token) { toast.error('Please log in to send feedback'); navigate('/User/Login'); return }
    if (!fbText.trim() || fbText.trim().length < 3) { toast.error('Please write your feedback first'); return }
    setFbBusy(true)
    try {
      const res = await fetch(`${API}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: fbText.trim() }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Failed')
      toast.success('Feedback sent — thank you! ✓')
      setModal(null)
      setFbText('')
    } catch (err) { toast.error(err.message || 'Something went wrong') }
    finally { setFbBusy(false) }
  }

  const menuClick = (item) => {
    if (item.route)      navigate(item.route)
    else if (item.modal) openModal(item.modal)
  }

  return (
    <main className="profile-page">

      {/* ── Header ── */}
      <div className="pf-premium-header">
        <div className="pf-top-bar">
          <button className="pf-back-btn" onClick={() => navigate(-1)} aria-label="Back">
            <i className="bi bi-chevron-left"></i>
          </button>
          <span className="pf-page-title">My Profile</span>
          <span className="online-badge" style={{ fontSize: 10 }}>20-999</span>
        </div>

        {/* Identity row */}
        <div className="pf-identity-row">
          <div className="pf-avatar-premium">
            <i className="bi bi-person-fill"></i>
            <div className="pf-vip-crown"><i className="bi bi-crown-fill"></i></div>
          </div>

          <div className="pf-identity-info">
            <div className="pf-username">{user ? user.username : 'Guest User'}</div>
            <div className="pf-vip-tag">
              <i className="bi bi-gem"></i> VIP {user?.vipLevel ?? 0}
            </div>
            <div className="pf-uid">UID: {user ? user.id?.toString().slice(-8).toUpperCase() : '—'}</div>
          </div>

          {/* Login/Register for guests, Logout for logged-in */}
          <div className="pf-identity-btns">
            {user ? (
              <button className="pf-logout-btn" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right"></i> Logout
              </button>
            ) : (
              <>
                <button className="pf-login-btn" onClick={() => navigate('/User/Login')}>
                  <i className="bi bi-box-arrow-in-right"></i> Login
                </button>
                <button className="pf-register-btn" onClick={() => navigate('/User/Register')}>
                  <i className="bi bi-person-plus-fill"></i> Register
                </button>
              </>
            )}
          </div>
        </div>

        {/* Balance card */}
        <div className="pf-balance-card">
          <div className="pf-balance-item">
            <span className="pf-balance-val">
              {user ? (user.balance ?? 0).toFixed(2) : '0.00'}
            </span>
            <span className="pf-balance-label">
              <span style={{ fontWeight:800, fontSize:11 }}>PKR</span> Balance
            </span>
          </div>
          <div className="pf-balance-divider"></div>
          <div className="pf-balance-item">
            <span className="pf-balance-val">{user?.points ?? 0}</span>
            <span className="pf-balance-label">
              <i className="bi bi-trophy-fill"></i> Points
            </span>
          </div>
          <div className="pf-balance-divider"></div>
          <div className="pf-balance-item">
            <span className="pf-balance-val">{user?.referralCount ?? 0}</span>
            <span className="pf-balance-label">
              <i className="bi bi-people-fill"></i> Referrals
            </span>
          </div>
        </div>

        {/* Withdraw / Deposit */}
        <div className="pf-actions">
          <button className="pf-action-item" onClick={() => navigate('/User/Withdraw')}>
            <div className="pf-action-icon-wrap pf-withdraw">
              <i className="bi bi-box-arrow-up"></i>
            </div>
            <span className="pf-action-label">Withdraw</span>
          </button>
          <div className="pf-actions-divider"></div>
          <button className="pf-action-item" onClick={() => navigate('/User/Deposit')}>
            <div className="pf-action-icon-wrap pf-deposit" style={{ position: 'relative' }}>
              <i className="bi bi-wallet2"></i>
              <span className="pf-deposit-badge">+5%</span>
            </div>
            <span className="pf-action-label">Deposit</span>
          </button>
        </div>
      </div>

      {/* ── Group 1 ── */}
      <div className="pf-group">
        {menuGroup1.map((item, i) => (
          <div key={i} className="pf-row" onClick={() => navigate(item.route)}>
            <div className="pf-row-left">
              <div className="pf-row-icon-wrap">
                <i className={`bi ${item.icon} pf-icon`} style={{ color: item.color }}></i>
              </div>
              <div className="pf-row-texts">
                <span className="pf-row-label">{item.label}</span>
                {item.sub && <span className="pf-row-sub">{item.sub}</span>}
              </div>
            </div>
            <i className="bi bi-chevron-right pf-arrow"></i>
          </div>
        ))}
      </div>

      {/* ── Group 2 ── */}
      <div className="pf-group" style={{ marginTop: 8 }}>
        {menuGroup2.map((item, i) => (
          <div key={i} className="pf-row" onClick={() => menuClick(item)}>
            <div className="pf-row-left">
              <div className="pf-row-icon-circle"
                style={{ background: item.color + '22', border: `1px solid ${item.color}44` }}>
                <i className={`bi ${item.icon}`} style={{ color: item.color, fontSize: 16 }}></i>
              </div>
              <span className="pf-row-label">{item.label}</span>
            </div>
            <div className="pf-row-right">
              {item.right && <span className="pf-row-sub-right">{item.right}</span>}
              <i className="bi bi-chevron-right pf-arrow"></i>
            </div>
          </div>
        ))}
      </div>

      {/* ══════════ FAQ MODAL ══════════ */}
      {modal === 'faq' && (
        <div className="users-modal-overlay" onClick={() => setModal(null)}>
          <div className="users-modal" style={{ maxWidth:520 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#5bc8f520', color:'#5bc8f5', borderColor:'#5bc8f530' }}>
                  <i className="bi bi-question-circle-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Frequently Asked Questions</div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>Everything about deposits, withdrawals & rewards</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              {FAQS.map((f, i) => (
                <div key={i} style={{ marginBottom:10, background:'#0d0d0d', border:'1px solid #1e1e1e', borderRadius:10, overflow:'hidden' }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    style={{
                      width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between',
                      gap:8, background:'transparent', border:'none', color:'#fff',
                      padding:'12px 14px', fontSize:13, fontWeight:700, cursor:'pointer', textAlign:'left',
                    }}>
                    {f.q}
                    <i className={`bi bi-chevron-${openFaq === i ? 'down' : 'right'}`} style={{ color:'#5bc8f5', flexShrink:0 }}></i>
                  </button>
                  {openFaq === i && (
                    <div style={{ padding:'0 14px 12px', fontSize:12, color:'#bbb', lineHeight:1.6 }}>
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ REWARD FEEDBACK MODAL ══════════ */}
      {modal === 'feedback' && (
        <div className="users-modal-overlay" onClick={() => setModal(null)}>
          <div className="users-modal" style={{ maxWidth:460 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ffa50020', color:'#ffa500', borderColor:'#ffa50030' }}>
                  <i className="bi bi-pencil-square"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Reward Feedback</div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>Share suggestions, issues or reward ideas</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <div className="users-field-label">Your Feedback</div>
              <textarea
                className="adm-input"
                style={{
                  width:'100%', minHeight:140, resize:'vertical',
                  background:'#0d0d0d', border:'1px solid #39ff1430', borderRadius:10,
                  color:'#fff', fontSize:13, padding:'12px 14px', outline:'none',
                }}
                maxLength={1000}
                placeholder="e.g. I would like to see faster withdrawals and more daily rewards…"
                value={fbText}
                onChange={e => setFbText(e.target.value)}
              />
              <div style={{ fontSize:11, color:'#555', marginTop:4, textAlign:'right' }}>
                {fbText.length}/1000
              </div>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setModal(null)}>Cancel</button>
              <button
                className="adm-submit-btn"
                style={{ width:'auto', padding:'8px 22px' }}
                disabled={fbBusy || fbText.trim().length < 3}
                onClick={submitFeedback}
              >
                {fbBusy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Sending…</> : <><i className="bi bi-send-fill"></i> Send Feedback</>}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}
