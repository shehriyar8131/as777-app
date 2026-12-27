import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm]         = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy]         = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.username || !form.password) {
      toast.error('Fill all fields')
      return
    }
    setBusy(true)
    try {
      const res  = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username, password: form.password }),
      })
      const data = await res.json()

      if (!data.success) {
        toast.error(data.message || 'Login failed')
        return
      }
      // All non-user accounts (admin, main_account, company, agent) may sign in here
      if (!['admin', 'main_account', 'company', 'agent'].includes(data.user?.role)) {
        toast.error('Access denied — not an admin account')
        return
      }

      localStorage.setItem('as777_admin_token', data.token)
      toast.success('Welcome, Admin!')
      navigate('/x7k9-panel/dashboard', { replace: true })

    } catch {
      toast.error('Cannot connect to server — is backend running on port 5000?')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="adm-login-page">
      <div className="adm-login-box">

        <div className="adm-login-logo">
          <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14', fontSize: 44 }}></i>
        </div>
        <h2 className="adm-login-title">Admin Panel</h2>
        <p className="adm-login-sub">AS777 Control Center</p>

        <form onSubmit={submit} noValidate autoComplete="off">

          <div className="adm-field">
            <i className="bi bi-person-fill adm-field-icon"></i>
            <input
              name="username"
              type="text"
              className="adm-input"
              placeholder="Username"
              value={form.username}
              onChange={handle}
              autoComplete="username"
            />
          </div>

          <div className="adm-field">
            <i className="bi bi-lock-fill adm-field-icon"></i>
            <input
              name="password"
              type={showPass ? 'text' : 'password'}
              className="adm-input"
              placeholder="Password"
              value={form.password}
              onChange={handle}
              autoComplete="current-password"
            />
            <button type="button" className="adm-eye" onClick={() => setShowPass(s => !s)}>
              <i className={`bi bi-eye${showPass ? '' : '-slash'}`}></i>
            </button>
          </div>

          <button type="submit" className="adm-submit-btn" disabled={busy}>
            {busy
              ? <><i className="bi bi-arrow-repeat adm-spin"></i> Signing in…</>
              : <><i className="bi bi-box-arrow-in-right"></i> Sign In</>
            }
          </button>

        </form>
      </div>
    </main>
  )
}
