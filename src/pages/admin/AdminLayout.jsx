import { useEffect, useState, useCallback, useRef } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const API   = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY  = 'as777_admin_token'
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
  const navigate               = useNavigate()
  const { token, authFetch }   = useAdminAuth()
  const [user, setUser]        = useState(null)
  const [checking, setChecking] = useState(true)
  const [dropOpen, setDropOpen] = useState(false)
  const dropRef                = useRef(null)

  useEffect(() => {
    if (!token) { navigate(LOGIN, { replace: true }); return }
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
      .catch(() => { localStorage.removeItem(TKEY); navigate(LOGIN, { replace: true }) })
  }, []) // eslint-disable-line

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem(TKEY)
    toast.success('Logged out')
    navigate(LOGIN, { replace: true })
  }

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

      {/* ── Sidebar ── */}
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

      {/* ── Main ── */}
      <main className="adm-main">
        <div className="adm-topbar">
          <span className="adm-topbar-title">
            <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14', marginRight: 8 }}></i>
            Admin Panel
          </span>

          {/* ── User dropdown ── */}
          <div className="adm-user-dropdown" ref={dropRef}>
            <button
              className="adm-user-btn"
              onClick={() => setDropOpen(o => !o)}
            >
              <div className="adm-user-avatar">
                <i className="bi bi-person-fill"></i>
              </div>
              <div className="adm-user-info">
                <span className="adm-user-name">{user.username}</span>
                <span className="adm-user-role">[{user.role}]</span>
              </div>
              <i className={`bi bi-chevron-${dropOpen ? 'up' : 'down'} adm-drop-arrow`}></i>
            </button>

            {dropOpen && (
              <div className="adm-drop-menu">
                {/* Profile header */}
                <div className="adm-drop-header">
                  <div className="adm-drop-avatar">
                    <i className="bi bi-person-fill"></i>
                  </div>
                  <div>
                    <div className="adm-drop-uname">{user.username}</div>
                    <div className="adm-drop-urole">
                      <span className="adm-badge adm-badge-red" style={{ fontSize: 10 }}>
                        {user.role}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="adm-drop-divider"></div>

                {/* Profile / Settings link */}
                <NavLink
                  to="/x7k9-panel/settings"
                  className="adm-drop-item"
                  onClick={() => setDropOpen(false)}
                >
                  <i className="bi bi-lock-fill"></i>
                  Change Password
                </NavLink>

                <div className="adm-drop-divider"></div>

                {/* Logout */}
                <button className="adm-drop-item adm-drop-logout" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right"></i>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="adm-content">
          <Outlet context={{ user, authFetch }} />
        </div>
      </main>
    </div>
  )
}
