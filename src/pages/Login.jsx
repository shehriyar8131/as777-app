import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = e => {
    e.preventDefault()
    if (!form.username || !form.password) { toast.error('Please fill all fields'); return }
    toast.success('Login successful!')
  }

  return (
    <main className="auth-full-page">

      {/* Back */}
      <button className="auth-back-btn" onClick={() => navigate(-1)} aria-label="Back">
        <i className="bi bi-chevron-left"></i>
      </button>

      {/* Logo */}
      <div className="auth-logo-wrap">
        <img src={logo} alt="AS777" className="auth-full-logo" />
      </div>

      {/* Promo strip */}
      <div className="auth-promo-strip">
        <i className="bi bi-airplane-fill" style={{ color: '#e63946', fontSize: 22 }}></i>
        <div className="auth-promo-text">
          <span>Invite friends and earn <b style={{ color: '#39ff14' }}>Rs600</b> bonus</span>
          <span>Download app now get <b style={{ color: '#39ff14' }}>Rs999</b> bonus</span>
        </div>
        <i className="bi bi-trophy-fill" style={{ color: '#ffd700', fontSize: 22 }}></i>
      </div>

      {/* Tabs */}
      <div className="auth-tabs">
        <button className="auth-tab" onClick={() => navigate('/User/Register')}>
          <span className="online-badge" style={{ marginRight: 6, fontSize: 10 }}>20-999</span>
          Register
        </button>
        <button className="auth-tab active">Login</button>
      </div>

      <form onSubmit={submit} noValidate className="auth-form">

        <label className="auth-label">
          <i className="bi bi-phone-fill"></i> Support Phone number / WhatsApp Login
        </label>
        <div className="auth-input-row">
          <div className="auth-prefix">
            <i className="bi bi-whatsapp" style={{ color: '#25d366' }}></i>
            <span>+92</span>
          </div>
          <input
            type="text"
            name="username"
            className="auth-input"
            placeholder="*Enter Phone number / Username"
            value={form.username}
            onChange={handle}
            autoComplete="username"
          />
        </div>

        <div className="auth-pass-label-row">
          <span className="auth-pass-opt active">
            <i className="bi bi-lock-fill"></i> Password Login
          </span>
        </div>
        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color: '#888' }}></i>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            className="auth-input"
            placeholder="*Enter password"
            value={form.password}
            onChange={handle}
            autoComplete="current-password"
          />
          <button type="button" className="auth-eye-btn"
            onClick={() => setShowPass(s => !s)} aria-label="Toggle password">
            <i className={`bi ${showPass ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        <label className="auth-remember">
          <div
            className={`auth-check${remember ? ' checked' : ''}`}
            onClick={() => setRemember(r => !r)}
            role="checkbox"
            aria-checked={remember}
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && setRemember(r => !r)}
          >
            {remember && <i className="bi bi-check-lg"></i>}
          </div>
          <span>Remember account password</span>
        </label>

        <button type="submit" className="auth-submit-btn">Login</button>

        <div className="auth-links-row">
          <span onClick={() => toast.error('Under development!')}>Customer Service</span>
          <span onClick={() => toast.error('Under development!')}>Demo</span>
        </div>

        <div className="auth-divider"><span>Quick login</span></div>

        <div className="auth-social-row">
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="N Login">
            <i className="bi bi-nintendo-switch" style={{ color: '#e63946' }}></i>
          </button>
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="Face ID">
            <i className="bi bi-emoji-smile" style={{ color: '#aaa' }}></i>
          </button>
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="Google">
            <i className="bi bi-google" style={{ color: '#ea4335' }}></i>
          </button>
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="Facebook">
            <i className="bi bi-facebook" style={{ color: '#1877f2' }}></i>
          </button>
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="Telegram">
            <i className="bi bi-telegram" style={{ color: '#0088cc' }}></i>
          </button>
        </div>

      </form>
    </main>
  )
}
