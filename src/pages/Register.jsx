import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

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
      {strength > 0 && <span style={{ fontSize:11, color:colors[strength] }}>{labels[strength]}</span>}
    </div>
  )
}

export default function Register() {
  const navigate     = useNavigate()
  const { login }    = useAuth()

  const [form, setForm]         = useState({ username:'', phone:'', password:'', confirm:'' })
  const [showPass, setShowPass] = useState(false)
  const [showConf, setShowConf] = useState(false)
  const [agreed, setAgreed]     = useState(false)
  const [busy, setBusy]         = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()

    if (!form.username)                 { toast.error('Username required'); return }
    if (!form.phone)                    { toast.error('Phone / WhatsApp required'); return }
    if (!/^[0-9]{10,15}$/.test(form.phone.trim())) {
      toast.error('Phone must be 10-15 digits'); return
    }
    if (!form.password)                 { toast.error('Password required'); return }
    if (form.password.length < 6)       { toast.error('Password must be at least 6 characters'); return }
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (!agreed)                        { toast.error('Please agree to the User Agreement'); return }

    setBusy(true)
    try {
      const res  = await fetch(`${API}/api/auth/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          username: form.username.trim(),
          password: form.password,
          phone:    form.phone.trim(),
        }),
      })
      const data = await res.json()

      if (!data.success) {
        toast.error(data.message || 'Registration failed')
        return
      }

      // Log in automatically with the returned token
      if (data.token) {
        localStorage.setItem('as777_token', data.token)
        // Use the login function to sync state, but credentials are already set
        // so just call refreshUser indirectly via navigate
      }

      toast.success('Account created! Welcome 🎉')
      navigate('/', { replace: true })
      window.location.reload()          // refresh to sync AuthContext with new token

    } catch {
      toast.error('Cannot connect to server')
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
        <i className="bi bi-airplane-fill" style={{ color:'#e63946', fontSize:22 }}></i>
        <div className="auth-promo-text">
          <span>Invite friends and earn <b style={{ color:'#39ff14' }}>Rs600</b> bonus</span>
          <span>Download app now get <b style={{ color:'#39ff14' }}>Rs999</b> bonus</span>
        </div>
        <i className="bi bi-trophy-fill" style={{ color:'#ffd700', fontSize:22 }}></i>
      </div>

      <div className="auth-tabs">
        <button className="auth-tab active">Register</button>
        <button className="auth-tab" onClick={() => navigate('/User/Login')}>Login</button>
      </div>

      <form onSubmit={submit} noValidate className="auth-form" autoComplete="off">

        {/* Username */}
        <label className="auth-label">
          <i className="bi bi-person-fill"></i> Username
        </label>
        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-person-fill" style={{ color:'#888' }}></i>
          </div>
          <input
            type="text"
            name="username"
            className="auth-input"
            placeholder="Enter username"
            value={form.username}
            onChange={handle}
            autoComplete="off"
          />
        </div>

        {/* Phone / WhatsApp */}
        <label className="auth-label" style={{ marginTop:12 }}>
          <i className="bi bi-whatsapp" style={{ color:'#25d366' }}></i> WhatsApp / Phone Number
        </label>
        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-whatsapp" style={{ color:'#25d366' }}></i>
          </div>
          <input
            type="tel"
            name="phone"
            className="auth-input"
            placeholder="e.g. 03001234567"
            value={form.phone}
            onChange={handle}
            autoComplete="off"
          />
        </div>

        {/* Password */}
        <div className="auth-pass-label-row" style={{ marginTop:12 }}>
          <span className="auth-pass-opt active">
            <i className="bi bi-lock-fill"></i> Password
          </span>
        </div>

        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color:'#888' }}></i>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            className="auth-input"
            placeholder="Enter password (min 6)"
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

        {/* Confirm Password */}
        <div className="auth-input-row" style={{ marginTop:10 }}>
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color:'#888' }}></i>
          </div>
          <input
            type={showConf ? 'text' : 'password'}
            name="confirm"
            className="auth-input"
            placeholder="Confirm password"
            value={form.confirm}
            onChange={handle}
            autoComplete="new-password"
          />
          <button type="button" className="auth-eye-btn"
            onClick={() => setShowConf(s => !s)} aria-label="Toggle confirm">
            <i className={`bi ${showConf ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        {/* Agreement */}
        <label className="auth-remember" style={{ marginTop:14, alignItems:'flex-start', gap:10 }}>
          <div
            className={`auth-check${agreed ? ' checked' : ''}`}
            onClick={() => setAgreed(a => !a)}
            role="checkbox"
            aria-checked={agreed}
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && setAgreed(a => !a)}
            style={{ flexShrink:0, marginTop:2 }}
          >
            {agreed && <i className="bi bi-check-lg"></i>}
          </div>
          <span style={{ fontSize:13, color:'#aaa', lineHeight:1.5 }}>
            I am over 18 years old and have read and agreed to{' '}
            <b style={{ color:'#fff', cursor:'pointer' }}
              onClick={e => { e.stopPropagation(); toast('Under development!') }}>
              User Agreement
            </b>
          </span>
        </label>

        {/* Submit */}
        <div style={{ position:'relative', marginTop:14 }}>
          <span className="online-badge" style={{
            position:'absolute', top:-12, right:10, fontSize:10, zIndex:2,
          }}>20-999</span>
          <button type="submit" className="auth-submit-btn" disabled={busy}>
            {busy
              ? <><i className="bi bi-arrow-repeat" style={{ animation:'spin 1s linear infinite' }}></i> Registering…</>
              : 'Register'
            }
          </button>
        </div>

        <div className="auth-links-row">
          <span onClick={() => toast('Under development!')}>Customer Service</span>
        </div>

      </form>
    </main>
  )
}
