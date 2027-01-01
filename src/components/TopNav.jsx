import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

export default function TopNav() {
  const navigate                            = useNavigate()
  const { user, logout, refreshBalance }    = useAuth()
  const { unreadCount }                     = useNotifications()
  const [refreshing, setRefreshing]         = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshBalance()
    setTimeout(() => setRefreshing(false), 600)
  }

  return (
    <nav className="top-nav">
      <button className="nav-menu-btn" aria-label="Menu" title="Menu">
        <i className="bi bi-list"></i>
      </button>

      <img
        src={logo}
        alt="AS777 Home"
        className="logo-img"
        onClick={() => navigate('/Home')}
        style={{ cursor: 'pointer' }}
        title="Go to Home"
      />

      <div className="nav-right">
        {user ? (
          <>
            {/* Balance with refresh button */}
            <div className="nav-balance-pill" onClick={() => navigate('/User/Profile')}>
              <span style={{ color:'#39ff14', fontSize:11, fontWeight:800, letterSpacing:0.5 }}>PKR</span>
              <span className="nav-balance-val">{(user.balance ?? 0).toFixed(2)}</span>
            </div>
            <button
              className="nav-refresh-btn"
              onClick={handleRefresh}
              title="Refresh balance"
              aria-label="Refresh balance"
            >
              <i className={`bi bi-arrow-clockwise${refreshing ? ' nav-spin' : ''}`}></i>
            </button>
            <button
              className="nav-bell-btn"
              onClick={() => navigate('/User/Notifications')}
              title="Notifications"
              aria-label="Notifications"
            >
              <i className="bi bi-bell-fill"></i>
              {unreadCount > 0 && (
                <span className="nav-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
            <button className="btn-username" onClick={() => navigate('/User/Profile')}
              title="Profile" aria-label="Profile">
              <i className="bi bi-person-circle"></i>
              <span className="nav-uname-text">{user.username}</span>
            </button>
          </>
        ) : (
          <>
            <button className="btn-login" onClick={() => navigate('/User/Login')}>
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
            </button>
            <button className="btn-register" onClick={() => navigate('/User/Register')}>
              <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
