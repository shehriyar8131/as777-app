import { useNavigate } from 'react-router-dom'

const menuItems = [
  { icon: 'bi-wallet2',          label: 'My Wallet',         path: null },
  { icon: 'bi-clock-history',    label: 'Betting History',   path: null },
  { icon: 'bi-arrow-down-circle-fill', label: 'Deposit',     path: null },
  { icon: 'bi-arrow-up-circle-fill',   label: 'Withdraw',    path: null },
  { icon: 'bi-people-fill',      label: 'Referral Program',  path: null },
  { icon: 'bi-shield-lock-fill', label: 'Security',          path: null },
  { icon: 'bi-translate',        label: 'Language',          path: null },
  { icon: 'bi-bell-fill',        label: 'Notifications',     path: null },
  { icon: 'bi-box-arrow-right',  label: 'Logout',            path: null, danger: true },
]

export default function Profile() {
  const navigate = useNavigate()

  return (
    <main>
      <div className="profile-header">
        <div className="profile-avatar" role="img" aria-label="Profile avatar">
          <i className="bi bi-person-fill" aria-hidden="true"></i>
        </div>
        <div className="profile-name">Guest User</div>
        <div className="profile-id">ID: --</div>
        <div className="profile-balance">
          <i className="bi bi-currency-rupee" aria-hidden="true"></i> 0.00
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14 }}>
          <button
            className="btn-login"
            onClick={() => navigate('/login')}
            style={{ borderRadius: 10, padding: '8px 24px' }}
          >
            <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
          </button>
          <button
            className="btn-register"
            onClick={() => navigate('/register')}
            style={{ borderRadius: 10, padding: '8px 24px' }}
          >
            <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
          </button>
        </div>
      </div>

      <nav aria-label="Profile menu">
        {menuItems.map((item, i) => (
          <div
            key={i}
            className="profile-menu-item"
            role="button"
            tabIndex={0}
            aria-label={item.label}
            onKeyDown={e => e.key === 'Enter' && item.path && navigate(item.path)}
            onClick={() => item.path && navigate(item.path)}
          >
            <i
              className={`bi ${item.icon}`}
              style={{ color: item.danger ? '#e63946' : '#e63946', fontSize: 20, width: 24 }}
              aria-hidden="true"
            ></i>
            <span style={{ color: item.danger ? '#e63946' : '#ddd' }}>{item.label}</span>
            <i className="bi bi-chevron-right arrow" aria-hidden="true"></i>
          </div>
        ))}
      </nav>
    </main>
  )
}
