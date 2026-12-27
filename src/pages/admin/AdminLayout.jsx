import { useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const BASE = '/x7k9-panel'

export default function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      navigate(BASE, { replace: true })
    }
  }, [user, loading, navigate])

  // Show spinner while verifying token — prevents blank flash
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: '#000',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#39ff14', fontSize: 32,
      }}>
        <i className="bi bi-arrow-repeat adm-spin"></i>
      </div>
    )
  }

  // Not admin → redirect handled by useEffect above, render nothing meanwhile
  if (!user || user.role !== 'admin') return null

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate(BASE, { replace: true })
  }

  const navItems = [
    { to: `${BASE}/dashboard`,   icon: 'bi-speedometer2',      label: 'Dashboard'   },
    { to: `${BASE}/deposits`,    icon: 'bi-arrow-down-circle', label: 'Deposits'    },
    { to: `${BASE}/withdrawals`, icon: 'bi-arrow-up-circle',   label: 'Withdrawals' },
    { to: `${BASE}/users`,       icon: 'bi-people-fill',       label: 'Users'       },
    { to: `${BASE}/settings`,    icon: 'bi-gear-fill',         label: 'Settings'    },
  ]

  return (
    <div className="adm-shell">
      {/* Sidebar */}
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

      {/* Main content */}
      <main className="adm-main">
        <div className="adm-topbar">
          <span className="adm-topbar-title">Admin Panel</span>
          <div className="adm-topbar-right">
            <span className="adm-admin-name">
              <i className="bi bi-person-circle"></i> {user.username}
            </span>
          </div>
        </div>
        <div className="adm-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
