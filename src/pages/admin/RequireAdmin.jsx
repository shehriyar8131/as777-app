import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'

const API        = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY       = 'as777_admin_token'
const ACTIVE_KEY = 'as777_admin_last_active'
const LOGIN      = '/x7k9-panel/login'
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Route-level guard for all /x7k9-panel/* routes (except /login).
 * Renders nothing (just a spinner) until the server confirms admin role.
 * Any failure → immediate redirect to admin login.
 */
export default function RequireAdmin() {
  const navigate         = useNavigate()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem(TKEY)

    // 1. No token → redirect immediately
    if (!token) {
      navigate(LOGIN, { replace: true })
      return
    }

    // 2. 30-day inactivity check
    const ts = localStorage.getItem(ACTIVE_KEY)
    if (ts && Date.now() - Number(ts) > THIRTY_DAYS_MS) {
      localStorage.removeItem(TKEY)
      localStorage.removeItem(ACTIVE_KEY)
      navigate(LOGIN, { replace: true })
      return
    }

    // 3. Server-side role verification
    fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => {
        if (d.success && ['admin', 'main_account'].includes(d.user?.role)) {
          setReady(true)
        } else {
          localStorage.removeItem(TKEY)
          localStorage.removeItem(ACTIVE_KEY)
          navigate(LOGIN, { replace: true })
        }
      })
      .catch(() => {
        navigate(LOGIN, { replace: true })
      })
  }, []) // eslint-disable-line

  // Show full-screen spinner while verifying — no content leaks
  if (!ready) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
      }}>
        <i
          className="bi bi-arrow-repeat adm-spin"
          style={{ fontSize: 36, color: '#39ff14' }}
        ></i>
        <span style={{ fontSize: 13, color: '#555' }}>Verifying session…</span>
      </div>
    )
  }

  return <Outlet />
}
