import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { login, user, loading } = useAuth()
  const [form, setForm]         = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy]         = useState(false)

  // Already logged in as admin → go straight to dashboard
  useEffect(() => {
    if (!loading && user?.role === 'admin') {
      navigate('/x7k9-panel/dashboard', { replace: true })
    }
  }, [user, loading, navigate])

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.username || !form.password) { toast.error('Fill all fields'); return }
    setBusy(true)
    try {
      const u = await login(form.username, form.password)
      if (u.role !== 'admin') {
        toast.error('Access denied')
        return
      }
      toast.success('Welcome, Admin')
      navigate('/x7k9-panel/dashboard', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  // Show spinner while checking existing token
  if (loading) {
    return (
      <main className="adm-login-page">
        <div style={{ color: '#39ff14', fontSize: 32 }}>
          <i className="bi bi-arrow-repeat adm-spin"></i>
        </div>
      </main>
    )
  }

  return (
    <main className="adm-login-page">
      <div className="adm-login-box">
        <div className="adm-login-logo">
          <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14', fontSize: 40 }}></i>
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
              autoComplete="new-password"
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
              autoComplete="new-password"
            />
            <button type="button" className="adm-eye" onClick={() => setShowPass(s => !s)}>
              <i className={`bi bi-eye${showPass ? '' : '-slash'}`}></i>
            </button>
          </div>

          <button type="submit" className="adm-submit-btn" disabled={busy}>
            {busy
              ? <><i className="bi bi-arrow-repeat adm-spin"></i> Signing in…</>
              : <><i className="bi bi-box-arrow-in-right"></i> Sign In</>}
          </button>
        </form>
      </div>
    </main>
  )
}
