import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function TopNav() {
  const navigate = useNavigate()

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
        <button className="btn-login" onClick={() => navigate('/User/Login')}
          title="Login" aria-label="Login">
          <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
        </button>
        <button className="btn-register" onClick={() => navigate('/User/Register')}
          title="Register" aria-label="Register">
          <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
        </button>
      </div>
    </nav>
  )
}
