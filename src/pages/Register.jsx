import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ phone: '', password: '', confirm: '', referral: '' })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    // placeholder – wire up your backend here
    alert('Registration submitted!')
  }

  return (
    <main className="auth-page" aria-label="Register">
      <div className="auth-logo">
        <img src={logo} alt="AS777" />
      </div>

      <h1 className="auth-title">Create Account</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label-custom" htmlFor="reg-phone">
            <i className="bi bi-phone-fill" aria-hidden="true"></i> Phone Number
          </label>
          <input
            id="reg-phone"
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
          <label className="form-label-custom" htmlFor="reg-password">
            <i className="bi bi-lock-fill" aria-hidden="true"></i> Password
          </label>
          <input
            id="reg-password"
            type="password"
            name="password"
            className="form-input"
            placeholder="Min 6 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label-custom" htmlFor="reg-confirm">
            <i className="bi bi-shield-lock-fill" aria-hidden="true"></i> Confirm Password
          </label>
          <input
            id="reg-confirm"
            type="password"
            name="confirm"
            className="form-input"
            placeholder="Re-enter password"
            value={form.confirm}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label-custom" htmlFor="reg-referral">
            <i className="bi bi-people-fill" aria-hidden="true"></i> Referral Code (optional)
          </label>
          <input
            id="reg-referral"
            type="text"
            name="referral"
            className="form-input"
            placeholder="Enter referral code"
            value={form.referral}
            onChange={handleChange}
            autoComplete="off"
          />
        </div>

        <button type="submit" className="btn-auth">
          <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
        </button>
      </form>

      <p className="auth-switch">
        Already have an account?{' '}
        <a onClick={() => navigate('/login')} role="button">Login</a>
      </p>
    </main>
  )
}
