import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'

export default function TopNav() {
  const navigate        = useNavigate()
  const { user, logout } = useAuth()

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
          /* ── Logged in: show balance + username ── */
          <>
            <div className="nav-balance-pill" onClick={() => navigate('/User/Profile')}>
              <i className="bi bi-currency-rupee" style={{ color: '#39ff14', fontSize: 13 }}></i>
              <span className="nav-balance-val">{(user.balance ?? 0).toFixed(2)}</span>
            </div>
            <button className="btn-username" onClick={() => navigate('/User/Profile')}
              title="Profile" aria-label="Profile">
              <i className="bi bi-person-circle"></i>
              <span className="nav-uname-text">{user.username}</span>
            </button>
          </>
        ) : (
          /* ── Guest: show Login + Register ── */
          <>
            <button className="btn-login" onClick={() => navigate('/User/Login')}
              title="Login" aria-label="Login">
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
            </button>
            <button className="btn-register" onClick={() => navigate('/User/Register')}
              title="Register" aria-label="Register">
              <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
