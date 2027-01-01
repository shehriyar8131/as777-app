import { useEffect, useState, useCallback, useRef } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

const API   = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY  = 'as777_admin_token'
const ACTIVE_KEY = 'as777_admin_last_active'
const LOGIN = '/x7k9-panel/login'
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

function isAdminSessionExpired() {
  const ts = localStorage.getItem(ACTIVE_KEY)
  if (!ts) return false
  return Date.now() - Number(ts) > THIRTY_DAYS_MS
}

function touchAdminActive() {
  localStorage.setItem(ACTIVE_KEY, String(Date.now()))
}

export function useAdminAuth() {
  const token = localStorage.getItem(TKEY)
  const authFetch = useCallback(async (path, opts = {}) => {
    touchAdminActive() // any admin API call = admin is active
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
  const navigate              = useNavigate()
  const location              = useLocation()
  const { token, authFetch }  = useAdminAuth()
  const [user, setUser]       = useState(null)
  const [checking, setChecking] = useState(true)
  const [dropOpen, setDropOpen] = useState(false)
  const [sideOpen, setSideOpen] = useState(false)
  const dropRef               = useRef(null)

  useEffect(() => {
    // If 30 days have passed since last admin activity, clear and redirect
    if (isAdminSessionExpired()) {
      localStorage.removeItem(TKEY)
      localStorage.removeItem(ACTIVE_KEY)
      navigate(LOGIN, { replace: true })
      return
    }
    if (!token) { navigate(LOGIN, { replace: true }); return }
    authFetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (d.success && ['admin', 'main_account'].includes(d.user?.role)) {
          setUser(d.user)
          setChecking(false)
        } else {
          localStorage.removeItem(TKEY)
          localStorage.removeItem(ACTIVE_KEY)
          navigate(LOGIN, { replace: true })
        }
      })
      .catch(() => {
        localStorage.removeItem(TKEY)
        localStorage.removeItem(ACTIVE_KEY)
        navigate(LOGIN, { replace: true })
      })
  }, []) // eslint-disable-line

  // Close dropdown on outside click
  useEffect(() => {
    const fn = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  // Auto-close sidebar on route change (mobile)
  useEffect(() => { setSideOpen(false) }, [location.pathname])

  // Lock body scroll when mobile sidebar open
  useEffect(() => {
    document.body.style.overflow = sideOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [sideOpen])

  const handleLogout = () => {
    localStorage.removeItem(TKEY)
    localStorage.removeItem(ACTIVE_KEY)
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

  // Sidebar nav — no logout, no settings
  const navItems = [
    { to: '/x7k9-panel/dashboard',    icon: 'bi-speedometer2',  label: 'Dashboard'       },
    { to: '/x7k9-panel/users',        icon: 'bi-people-fill',   label: 'User Management' },
    { to: '/x7k9-panel/withdrawals',  icon: 'bi-cash-stack',    label: 'Withdrawals'     },
    { to: '/x7k9-panel/banners',           icon: 'bi-images',        label: 'Promo Banners'     },
    { to: '/x7k9-panel/bonuses',           icon: 'bi-gift-fill',     label: 'Bonuses'           },
    { to: '/x7k9-panel/auto-bonus',        icon: 'bi-stars',         label: 'Auto Bonus'        },
    { to: '/x7k9-panel/referral-settings', icon: 'bi-people-fill',   label: 'Referral Settings' },
    { to: '/x7k9-panel/feedback',         icon: 'bi-chat-left-text-fill', label: 'Feedback' },
    { to: '/x7k9-panel/chat',             icon: 'bi-chat-dots-fill',      label: 'Support Chat' },
  ]

  const SidebarContent = () => (
    <>
      <div className="adm-sidebar-logo">
        <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14' }}></i>
        <span>AS777</span>
        <button className="adm-sidebar-close" onClick={() => setSideOpen(false)}>
          <i className="bi bi-x-lg"></i>
        </button>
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
    </>
  )

  return (
    <div className="adm-shell">

      {/* Mobile backdrop */}
      {sideOpen && <div className="adm-backdrop" onClick={() => setSideOpen(false)} />}

      {/* Desktop sidebar */}
      <aside className="adm-sidebar adm-sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <aside className={`adm-sidebar adm-sidebar-mobile${sideOpen ? ' open' : ''}`}>
        <SidebarContent />
      </aside>

      {/* Main */}
      <main className="adm-main">
        <div className="adm-topbar">
          <div className="adm-topbar-left">
            <button className="adm-hamburger" onClick={() => setSideOpen(o => !o)}>
              <i className={`bi ${sideOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
            </button>
            <span className="adm-topbar-title">
              <i className="bi bi-shield-lock-fill" style={{ color: '#39ff14' }}></i>
              Admin Panel
            </span>
          </div>

          {/* Top-right user dropdown */}
          <div className="adm-user-dropdown" ref={dropRef}>
            <button className="adm-user-btn" onClick={() => setDropOpen(o => !o)}>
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

                {/* Profile → change password */}
                <NavLink
                  to="/x7k9-panel/profile"
                  className="adm-drop-item"
                  onClick={() => setDropOpen(false)}
                >
                  <i className="bi bi-person-circle"></i>
                  Profile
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
