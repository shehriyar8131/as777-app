import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import DownloadBanner from './DownloadBanner'

export default function TopNav() {
  const navigate = useNavigate()

  return (
    <>
    <DownloadBanner />
    <nav className="top-nav">
      <button
        style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: 20, padding: 0, cursor: 'pointer' }}
        aria-label="Menu"
      >
        <i className="bi bi-list"></i>
      </button>

      <img src={logo} alt="AS777" className="logo-img" />

      <div className="nav-right">
        <span className="online-badge">20-999</span>
        <button className="btn-login" onClick={() => navigate('/login')}>Login</button>
        <button className="btn-register" onClick={() => navigate('/register')}>Register</button>
      </div>
    </nav>
    </>
  )
}
