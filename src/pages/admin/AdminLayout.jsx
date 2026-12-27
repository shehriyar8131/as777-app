import { useEffect, useState, useCallback } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const API  = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY = 'as777_admin_token'
const LOGIN = '/x7k9-panel/login'

export function useAdminAuth() {
  const token = localStorage.getItem(TKEY)
  const authFetch = useCallback(async (path, opts = {}) => {
    return fetch(`${API}${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(opts.headers || {}),
      },
    })
  }, [token])
  return { token, authFetch }
}

export default function AdminLayout() {
  const navigate             = useNavigate()
  const { token, authFetch } = useAdminAuth()
  const [user, setUser]      = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // No token → go to login immediately, no spinner
    if (!token) {
      navigate(LOGIN, { replace: true })
      return
    }

    authFetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.user?.role === 'admin') {
          setUser(d.user)
          setChecking(false)
        } else {
          localStorage.removeItem(TKEY)
          navigate(LOGIN, { replace: true })
        }
      })
      .catch(() => {
        localStorage.removeItem(TKEY)
        navigate(LOGIN, { replace: true })
      })
  }, []) // eslint-disable-line

  const handleLogout = () => {
    localStorage.removeItem(TKEY)
    toast.success('Logged out')
    navigate(LOGIN, { replace: true })
  }

  // Show spinner only while verifying existing token
  if (checking) {
    return (
      <div style={{
        minHeight: '100vh', background: '#000',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16,
      }}>
        <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize: 36, color: '#39ff14' }}></i>
        <span style={{ fontSize: 13, color: '#555' }}>Verifying session…</span>
      </div>
    )
  }

  if (!user) return null

  const navItems = [
    { to: '/x7k9-panel/dashboard',   icon: 'bi-speedometer2',      label: 'Dashboard'   },
    { to: '/x7k9-panel/deposits',    icon: 'bi-arrow-down-circle', label: 'Deposits'    },
    { to: '/x7k9-panel/withdrawals', icon: 'bi-arrow-up-circle',   label: 'Withdrawals' },
    { to: '/x7k9-panel/users',       icon: 'bi-people-fill',       label: 'Users'       },
    { to: '/x7k9-panel/settings',    icon: 'bi-gear-fill',         label: 'Settings'    },
  ]

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-sidebar-logo">
          <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14' }}></i>
          <span>AS777</span>
        </div>
        <nav className="adm-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `adm-nav-item${isActive ? ' active' : ''}`}>
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="adm-logout-btn" onClick={handleLogout}>
          <i className="bi bi-box-arrow-left"></i>
          <span>Logout</span>
        </button>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar">
          <span className="adm-topbar-title">
            <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14', marginRight: 8 }}></i>
            Admin Panel
          </span>
          <span className="adm-admin-name">
            <i className="bi bi-person-circle"></i> {user.username}
          </span>
        </div>
        <div className="adm-content">
          <Outlet context={{ user, authFetch }} />
        </div>
      </main>
    </div>
  )
}
