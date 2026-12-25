import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ phone: '', password: '' })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    alert('Login submitted!')
  }

  return (
    <main className="auth-page" aria-label="Login">
      <div className="auth-logo">
        <img src={logo} alt="AS777" />
      </div>

      <h1 className="auth-title">Welcome Back</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label-custom" htmlFor="login-phone">
            <i className="bi bi-phone-fill" aria-hidden="true"></i> Phone Number
          </label>
          <input
            id="login-phone"
            type="tel"
            name="phone"
            className="form-input"
            placeholder="+92 300 0000000"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label-custom" htmlFor="login-password">
            <i className="bi bi-lock-fill" aria-hidden="true"></i> Password
          </label>
          <input
            id="login-password"
            type="password"
            name="password"
            className="form-input"
            placeholder="Enter password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </div>

        <div style={{ textAlign: 'right', marginBottom: 8 }}>
          <a style={{ color: '#39ff14', fontSize: 13, cursor: 'pointer', textDecoration: 'none' }}
             title="Reset your password">
            Forgot Password?
          </a>
        </div>

        <button type="submit" className="btn-auth">
          <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
        </button>
      </form>

      <p className="auth-switch">
        Don&apos;t have an account?{' '}
        <a onClick={() => navigate('/register')} role="button">Register</a>
      </p>
    </main>
  )
}
