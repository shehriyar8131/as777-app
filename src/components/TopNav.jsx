import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function TopNav() {
  const navigate = useNavigate()

  return (
    <nav className="top-nav">
      <button
        className="nav-menu-btn"
        aria-label="Open menu"
        title="Menu"
      >
        <i className="bi bi-list"></i>
      </button>

      <img
        src={logo}
        alt="AS777 Home"
        className="logo-img"
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer' }}
        title="Go to Home"
      />

      <div className="nav-right">
        <span className="online-badge" title="Active players online">20-999</span>

        <a
          href="/login"
          className="btn-login"
          onClick={e => { e.preventDefault(); navigate('/login') }}
          title="Login to your AS777 account"
          aria-label="Login"
        >
          <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
        </a>

        <a
          href="/register"
          className="btn-register"
          onClick={e => { e.preventDefault(); navigate('/register') }}
          title="Create a new AS777 account"
          aria-label="Register"
        >
          <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
        </a>
      </div>
    </nav>
  )
}
