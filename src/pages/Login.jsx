import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate         = useNavigate()
  const { login }        = useAuth()
  const [form, setForm]  = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy]  = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.username || !form.password) { toast.error('Fill all fields'); return }
    setBusy(true)
    try {
      await login(form.username.trim(), form.password)
      toast.success('Login successful!')
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-full-page">

      <button className="auth-back-btn" onClick={() => navigate(-1)} aria-label="Back">
        <i className="bi bi-chevron-left"></i>
      </button>

      <div className="auth-logo-wrap">
        <img src={logo} alt="AS777" className="auth-full-logo" />
      </div>

      <div className="auth-promo-strip">
        <i className="bi bi-airplane-fill" style={{ color: '#e63946', fontSize: 22 }}></i>
        <div className="auth-promo-text">
          <span>Invite friends and earn <b style={{ color: '#39ff14' }}>Rs600</b> bonus</span>
          <span>Download app now get <b style={{ color: '#39ff14' }}>Rs999</b> bonus</span>
        </div>
        <i className="bi bi-trophy-fill" style={{ color: '#ffd700', fontSize: 22 }}></i>
      </div>

      <div className="auth-tabs">
        <button className="auth-tab" onClick={() => navigate('/User/Register')}>
          <span className="online-badge" style={{ marginRight: 6, fontSize: 10 }}>20-999</span>
          Register
        </button>
        <button className="auth-tab active">Login</button>
      </div>

      <form onSubmit={submit} noValidate className="auth-form" autoComplete="off">

        <label className="auth-label">
          <i className="bi bi-whatsapp" style={{ color: '#25d366' }}></i> Username / WhatsApp
        </label>
        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-person-fill" style={{ color: '#888' }}></i>
          </div>
          <input
            type="text"
            name="username"
            className="auth-input"
            placeholder="Enter Username or WhatsApp number"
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
            placeholder="Enter password"
            value={form.password}
            onChange={handle}
            autoComplete="current-password"
          />
          <button type="button" className="auth-eye-btn"
            onClick={() => setShowPass(s => !s)} aria-label="Toggle password">
            <i className={`bi ${showPass ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        <button type="submit" className="auth-submit-btn" disabled={busy}>
          {busy
            ? <><i className="bi bi-arrow-repeat adm-spin"></i> Logging in…</>
            : 'Login'
          }
        </button>

        <div className="auth-links-row">
          <span onClick={() => toast('Under development!')}>Customer Service</span>
        </div>

      </form>
    </main>
  )
}
