import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const soon = (label) => toast(`"${label}" coming soon!`)

const menuGroup1 = [
  { icon: 'bi-camera-reels-fill',         label: 'My Records',          sub: 'Details, records, reports, recover balance', color: '#e63946', route: '/User/Records' },
  { icon: 'bi-credit-card-2-front-fill',  label: 'Manage withdrawal',   sub: 'Withdraw, accounts & withdrawal password', color: '#e63946', route: '/User/WithdrawMain' },
]
const menuGroup2 = [
  { icon: 'bi-person-plus-fill',    label: 'Invite',          route: '/Invite/Users', right: 'Get Rs 600', color: '#39ff14' },
  { icon: 'bi-compass-fill',        label: 'Discover',        route: '/Home',         right: 'Explore games, promos & live events', color: '#5bc8f5' },
  { icon: 'bi-person-badge-fill',   label: 'Profile',         route: '/User/Account', right: 'Username, UID, creation date & password', color: '#a78bfa' },
  { icon: 'bi-shield-fill-check',   label: 'Security Center', right: null,  gift: true,         color: '#ffd700' },
  { icon: 'bi-search',              label: 'Find us',         right: 'Prevent it from opening', color: '#888'    },
  { icon: 'bi-globe2',              label: 'Language',        right: 'English',                 color: '#5bc8f5' },
  { icon: 'bi-question-circle-fill',label: 'FAQ',             right: null,                      color: '#888'    },
  { icon: 'bi-pencil-square',       label: 'Reward Feedback', right: null,                      color: '#ffa500' },
  { icon: 'bi-tablet-fill',         label: 'Login device',    right: null,                      color: '#888'    },
  { icon: 'bi-moon-stars-fill',     label: 'Night mode',      right: null,                      color: '#a78bfa' },
]

export default function Profile() {
  const navigate       = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/', { replace: true })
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
          <div key={i} className="pf-row" onClick={() => item.route ? navigate(item.route) : soon(item.label)}>
            <div className="pf-row-left">
              <div className="pf-row-icon-circle"
                style={{ background: item.color + '22', border: `1px solid ${item.color}44` }}>
                <i className={`bi ${item.icon}`} style={{ color: item.color, fontSize: 16 }}></i>
              </div>
              <span className="pf-row-label">{item.label}</span>
            </div>
            <div className="pf-row-right">
              {item.right && <span className="pf-row-sub-right">{item.right}</span>}
              {item.gift && (
                <span className="pf-gift-badge">
                  <i className="bi bi-gift-fill" style={{ color: '#ffd700', fontSize: 13 }}></i>
                  <span className="online-badge" style={{ fontSize: 9 }}>20-999</span>
                </span>
              )}
              <i className="bi bi-chevron-right pf-arrow"></i>
            </div>
          </div>
        ))}
      </div>

    </main>
  )
}
