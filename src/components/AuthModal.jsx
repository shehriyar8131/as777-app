import { useState } from 'react'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'

function LoginForm({ onSwitch, onClose }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = e => {
    e.preventDefault()
    if (!form.username || !form.password) {
      toast.error('Please fill all fields')
      return
    }
    toast.success('Login successful!')
    onClose()
  }

  return (
    <div className="auth-modal-body">
      <img src={logo} alt="AS777" className="auth-modal-logo" />
      <h2 className="auth-modal-title">Welcome Back</h2>
      <p className="auth-modal-sub">Login to your AS777 account</p>

      <form onSubmit={submit} noValidate>
        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-whatsapp"></i></div>
          <input
            type="text"
            name="username"
            className="auth-field-input"
            placeholder="WhatsApp Number / Username"
            value={form.username}
            onChange={handle}
            autoComplete="username"
          />
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-lock-fill"></i></div>
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            className="auth-field-input"
            placeholder="Password"
            value={form.password}
            onChange={handle}
            autoComplete="current-password"
          />
          <button
            type="button"
            className="auth-field-eye"
            onClick={() => setShowPass(s => !s)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
          >
            <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`}></i>
          </button>
        </div>

        <div className="auth-forgot">
          <span onClick={() => toast.error('Password reset under development!')}>
            Forgot Password?
          </span>
        </div>

        <button type="submit" className="auth-modal-btn">
          <i className="bi bi-box-arrow-in-right"></i> Login
        </button>
      </form>

      <p className="auth-modal-switch">
        Don't have an account?{' '}
        <span onClick={onSwitch}>Register</span>
      </p>
    </div>
  )
}

function RegisterForm({ onSwitch, onClose }) {
  const [form, setForm] = useState({
    name: '', username: '', whatsapp: '', password: '', confirm: '', referral: ''
  })
  const [showPass, setShowPass]       = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = e => {
    e.preventDefault()
    if (!form.name || !form.username || !form.whatsapp || !form.password || !form.confirm) {
      toast.error('Please fill all required fields')
      return
    }
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    toast.success('Registration successful!')
    onClose()
  }

  return (
    <div className="auth-modal-body">
      <img src={logo} alt="AS777" className="auth-modal-logo" />
      <h2 className="auth-modal-title">Create Account</h2>
      <p className="auth-modal-sub">Join AS777 and start winning</p>

      <form onSubmit={submit} noValidate>
        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-person-fill"></i></div>
          <input
            type="text"
            name="name"
            className="auth-field-input"
            placeholder="Full Name"
            value={form.name}
            onChange={handle}
            autoComplete="name"
          />
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-at"></i></div>
          <input
            type="text"
            name="username"
            className="auth-field-input"
            placeholder="Username"
            value={form.username}
            onChange={handle}
            autoComplete="username"
          />
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-whatsapp"></i></div>
          <input
            type="tel"
            name="whatsapp"
            className="auth-field-input"
            placeholder="WhatsApp Number"
            value={form.whatsapp}
            onChange={handle}
            autoComplete="tel"
          />
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-lock-fill"></i></div>
          <input
            type={showPass ? 'text' : 'password'}
            name="password"
            className="auth-field-input"
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={handle}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="auth-field-eye"
            onClick={() => setShowPass(s => !s)}
            aria-label={showPass ? 'Hide' : 'Show'}
          >
            <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`}></i>
          </button>
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-shield-lock-fill"></i></div>
          <input
            type={showConfirm ? 'text' : 'password'}
            name="confirm"
            className="auth-field-input"
            placeholder="Confirm Password"
            value={form.confirm}
            onChange={handle}
            autoComplete="new-password"
          />
          <button
            type="button"
            className="auth-field-eye"
            onClick={() => setShowConfirm(s => !s)}
            aria-label={showConfirm ? 'Hide' : 'Show'}
          >
            <i className={`bi ${showConfirm ? 'bi-eye-slash' : 'bi-eye'}`}></i>
          </button>
        </div>

        <div className="auth-field">
          <div className="auth-field-icon"><i className="bi bi-people-fill"></i></div>
          <input
            type="text"
            name="referral"
            className="auth-field-input"
            placeholder="Referral Code (optional)"
            value={form.referral}
            onChange={handle}
            autoComplete="off"
          />
        </div>

        <button type="submit" className="auth-modal-btn">
          <i className="bi bi-person-plus-fill"></i> Register
        </button>
      </form>

      <p className="auth-modal-switch">
        Already have an account?{' '}
        <span onClick={onSwitch}>Login</span>
      </p>
    </div>
  )
}

export default function AuthModal({ mode, onClose }) {
  const [currentMode, setCurrentMode] = useState(mode) // 'login' | 'register'

  return (
    <div
      className="auth-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={currentMode === 'login' ? 'Login' : 'Register'}
    >
      <div
        className="auth-modal-sheet"
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button className="auth-modal-close" onClick={onClose} aria-label="Close">
          <i className="bi bi-x-lg"></i>
        </button>

        {/* Tab switcher */}
        <div className="auth-modal-tabs">
          <button
            className={`auth-modal-tab${currentMode === 'login' ? ' active' : ''}`}
            onClick={() => setCurrentMode('login')}
          >
            Login
          </button>
          <button
            className={`auth-modal-tab${currentMode === 'register' ? ' active' : ''}`}
            onClick={() => setCurrentMode('register')}
          >
            Register
          </button>
        </div>

        {currentMode === 'login'
          ? <LoginForm    onSwitch={() => setCurrentMode('register')} onClose={onClose} />
          : <RegisterForm onSwitch={() => setCurrentMode('login')}    onClose={onClose} />
        }
      </div>
    </div>
  )
}
