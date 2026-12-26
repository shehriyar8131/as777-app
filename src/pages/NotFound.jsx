import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <main className="notfound-page">
      <img src={logo} alt="AS777" className="notfound-logo" />

      <div className="notfound-code">404</div>

      <h1 className="notfound-title">Page Not Found</h1>
      <p className="notfound-desc">
        The page you're looking for doesn't exist or has been moved.
      </p>

      <button className="btn-auth notfound-btn" onClick={() => navigate('/')}>
        <i className="bi bi-house-fill" aria-hidden="true"></i> Go to Home
      </button>
    </main>
  )
}
