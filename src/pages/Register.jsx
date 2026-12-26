import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'

function PasswordStrength({ password }) {
  const strength = !password ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4
    : 3

  const colors = ['#333', '#e63946', '#ffa500', '#ffd700', '#39ff14']
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  return (
    <div className="auth-strength">
      <span className="auth-strength-label">Strength</span>
      <div className="auth-strength-bars">
        {[1,2,3,4].map(i => (
          <div key={i} className="auth-strength-bar"
            style={{ background: i <= strength ? colors[strength] : '#333' }} />
        ))}
      </div>
      {strength > 0 && <span style={{ fontSize: 11, color: colors[strength] }}>{labels[strength]}</span>}
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm]           = useState({ username: '', password: '', confirm: '' })
  const [showPass, setShowPass]   = useState(false)
  const [showConf, setShowConf]   = useState(false)
  const [agreed, setAgreed]       = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = e => {
    e.preventDefault()
    if (!form.username || !form.password || !form.confirm) { toast.error('Please fill all fields'); return }
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    if (!agreed) { toast.error('Please agree to the User Agreement'); return }
    toast.success('Registration successful!')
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
        <button className="auth-tab active">Register</button>
        <button className="auth-tab" onClick={() => navigate('/User/Login')}>Login</button>
      </div>

      <form onSubmit={submit} noValidate className="auth-form">

        <label className="auth-label">
          <i className="bi bi-phone-fill"></i> Support Phone number / WhatsApp Register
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
            <i className="bi bi-lock-fill"></i> Password registration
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
            autoComplete="new-password"
          />
          <button type="button" className="auth-eye-btn"
            onClick={() => setShowPass(s => !s)} aria-label="Toggle password">
            <i className={`bi ${showPass ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        <PasswordStrength password={form.password} />

        <div className="auth-input-row" style={{ marginTop: 10 }}>
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color: '#888' }}></i>
          </div>
          <input
            type={showConf ? 'text' : 'password'}
            name="confirm"
            className="auth-input"
            placeholder="*Enter password again"
            value={form.confirm}
            onChange={handle}
            autoComplete="new-password"
          />
          <button type="button" className="auth-eye-btn"
            onClick={() => setShowConf(s => !s)} aria-label="Toggle confirm">
            <i className={`bi ${showConf ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        <label className="auth-remember" style={{ marginTop: 14, alignItems: 'flex-start', gap: 10 }}>
          <div
            className={`auth-check${agreed ? ' checked' : ''}`}
            onClick={() => setAgreed(a => !a)}
            role="checkbox"
            aria-checked={agreed}
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && setAgreed(a => !a)}
            style={{ flexShrink: 0, marginTop: 2 }}
          >
            {agreed && <i className="bi bi-check-lg"></i>}
          </div>
          <span style={{ fontSize: 13, color: '#aaa', lineHeight: 1.5 }}>
            I am over 18 years old and have read and agreed to{' '}
            <b style={{ color: '#fff', cursor: 'pointer' }}
              onClick={() => toast.error('Under development!')}>User Agreement</b>
          </span>
        </label>

        <div style={{ position: 'relative', marginTop: 14 }}>
          <span className="online-badge" style={{
            position: 'absolute', top: -12, right: 10, fontSize: 10, zIndex: 2
          }}>20-999</span>
          <button type="submit" className="auth-submit-btn">Register</button>
        </div>

        <div className="auth-links-row">
          <span onClick={() => toast.error('Under development!')}>Customer Service</span>
          <span onClick={() => toast.error('Under development!')}>Demo</span>
        </div>

        <div className="auth-divider"><span>Binding Registration</span></div>

        <div className="auth-social-row">
          <button type="button" className="auth-social-btn" onClick={() => toast.error('Under development!')} title="N Login">
            <i className="bi bi-nintendo-switch" style={{ color: '#e63946' }}></i>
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
