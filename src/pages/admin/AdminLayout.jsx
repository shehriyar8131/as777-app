import { useEffect, useState, useCallback } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const API   = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const BASE  = '/x7k9-panel'
const TKEY  = 'as777_admin_token'

// Standalone admin auth — does NOT depend on AuthContext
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
  const navigate          = useNavigate()
  const { token, authFetch } = useAdminAuth()
  const [user, setUser]   = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!token) {
      setChecking(false)
      navigate(BASE, { replace: true })
      return
    }
    // Verify token is valid + still admin
    authFetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.user?.role === 'admin') {
          setUser(d.user)
        } else {
          localStorage.removeItem(TKEY)
          navigate(BASE, { replace: true })
        }
      })
      .catch(() => {
        localStorage.removeItem(TKEY)
        navigate(BASE, { replace: true })
      })
      .finally(() => setChecking(false))
  }, []) // eslint-disable-line

  const handleLogout = () => {
    localStorage.removeItem(TKEY)
    toast.success('Logged out')
    navigate(BASE, { replace: true })
  }

  if (checking) {
    return (
      <div style={{
        minHeight: '100vh', background: '#000',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16, color: '#39ff14',
      }}>
        <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize: 36 }}></i>
        <span style={{ fontSize: 14, color: '#555' }}>Verifying…</span>
      </div>
    )
  }

  if (!user) return null

  const navItems = [
    { to: `${BASE}/dashboard`,   icon: 'bi-speedometer2',      label: 'Dashboard'   },
    { to: `${BASE}/deposits`,    icon: 'bi-arrow-down-circle', label: 'Deposits'    },
    { to: `${BASE}/withdrawals`, icon: 'bi-arrow-up-circle',   label: 'Withdrawals' },
    { to: `${BASE}/users`,       icon: 'bi-people-fill',       label: 'Users'       },
    { to: `${BASE}/settings`,    icon: 'bi-gear-fill',         label: 'Settings'    },
  ]

  return (
    <div className="adm-shell">

      {/* ── Sidebar ── */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar-logo">
          <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14' }}></i>
          <span>AS777</span>
        </div>

        <nav className="adm-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `adm-nav-item${isActive ? ' active' : ''}`}
            >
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

      {/* ── Main ── */}
      <main className="adm-main">
        <div className="adm-topbar">
          <span className="adm-topbar-title">
            <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14', marginRight: 8 }}></i>
            Admin Panel
          </span>
          <div className="adm-topbar-right">
            <span className="adm-admin-name">
              <i className="bi bi-person-circle"></i> {user.username}
            </span>
          </div>
        </div>

        <div className="adm-content">
          <Outlet context={{ user, authFetch }} />
        </div>
      </main>

    </div>
  )
}
