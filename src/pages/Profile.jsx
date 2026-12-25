import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const soon = (label) => toast.error(`"${label}" is under development. Coming soon!`)

const topActions = [
  { icon: 'bi-box-arrow-up',   label: 'Withdraw', badge: null },
  { icon: 'bi-wallet2',        label: 'Deposit',  badge: '+5%' },
]

const menuItems = [
  {
    icon: 'bi-clock-history',
    label: 'My Records',
    sub: 'Details, records, reports, recover balance',
    danger: false,
  },
  {
    icon: 'bi-credit-card-2-back',
    label: 'Manage withdrawal',
    sub: null,
    danger: false,
  },
]

const menuItems2 = [
  { icon: 'bi-people',         label: 'Invite',          sub: 'Get Rs 600',          badge: null },
  { icon: 'bi-compass',        label: 'Discover',         sub: null,                  badge: null },
  { icon: 'bi-person',         label: 'Profile',          sub: null,                  badge: null },
  { icon: 'bi-shield-check',   label: 'Security Center',  sub: null,                  badge: '20-999' },
  { icon: 'bi-search',         label: 'Find us',          sub: 'Prevent it from opening', badge: null },
  { icon: 'bi-globe',          label: 'Language',         sub: 'English',             badge: null },
  { icon: 'bi-question-circle',label: 'FAQ',              sub: null,                  badge: null },
  { icon: 'bi-chat-square-text',label: 'Reward Feedback', sub: null,                  badge: null },
  { icon: 'bi-tablet',         label: 'Login device',     sub: null,                  badge: null },
  { icon: 'bi-moon',           label: 'Night mode',       sub: null,                  badge: null },
]

export default function Profile() {
  const navigate = useNavigate()

  return (
    <main className="profile-page">

      {/* ── Header ── */}
      <div className="profile-top">
        <div className="profile-top-inner">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar-circle">
              <i className="bi bi-person-fill" aria-hidden="true"></i>
            </div>
          </div>
          <div className="profile-guest-text">
            Please first{' '}
            <span
              className="profile-link"
              onClick={() => navigate('/login')}
            >Login</span>
            {' '}Or{' '}
            <span
              className="profile-link"
              onClick={() => navigate('/register')}
            >Register</span>
          </div>
          <div className="profile-top-btns">
            <a
              href="/login"
              className="btn-login"
              onClick={e => { e.preventDefault(); navigate('/login') }}
              title="Login"
            >Login</a>
            <a
              href="/register"
              className="btn-register"
              onClick={e => { e.preventDefault(); navigate('/register') }}
              title="Register"
            >Register</a>
          </div>
          <div className="profile-online-badge">
            <span className="online-badge">20-999</span>
          </div>
        </div>

        {/* Withdraw / Deposit */}
        <div className="profile-actions-row">
          {topActions.map(a => (
            <button
              key={a.label}
              className="profile-action-btn"
              onClick={() => soon(a.label)}
              title={a.label}
            >
              <div className="profile-action-icon">
                <i className={`bi ${a.icon}`} aria-hidden="true"></i>
                {a.badge && <span className="profile-action-badge">{a.badge}</span>}
              </div>
              <span>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Group 1: Records & Withdrawal ── */}
      <div className="profile-menu-group">
        {menuItems.map((item, i) => (
          <div
            key={i}
            className="profile-menu-item"
            role="button"
            tabIndex={0}
            onClick={() => soon(item.label)}
            onKeyDown={e => e.key === 'Enter' && soon(item.label)}
          >
            <i className={`bi ${item.icon} pmi-icon`} aria-hidden="true"></i>
            <div className="pmi-text">
              <span className="pmi-label">{item.label}</span>
              {item.sub && <span className="pmi-sub">{item.sub}</span>}
            </div>
            <i className="bi bi-chevron-right pmi-arrow" aria-hidden="true"></i>
          </div>
        ))}
      </div>

      {/* ── Group 2: Main Menu ── */}
      <div className="profile-menu-group" style={{ marginTop: 10 }}>
        {menuItems2.map((item, i) => (
          <div
            key={i}
            className="profile-menu-item"
            role="button"
            tabIndex={0}
            onClick={() => soon(item.label)}
            onKeyDown={e => e.key === 'Enter' && soon(item.label)}
          >
            <i className={`bi ${item.icon} pmi-icon`} aria-hidden="true"></i>
            <div className="pmi-text">
              <span className="pmi-label">{item.label}</span>
            </div>
            {item.sub && <span className="pmi-sub-right">{item.sub}</span>}
            {item.badge && (
              <span className="online-badge" style={{ fontSize: 10, marginRight: 6 }}>
                {item.badge}
              </span>
            )}
            <i className="bi bi-chevron-right pmi-arrow" aria-hidden="true"></i>
          </div>
        ))}
      </div>

    </main>
  )
}
