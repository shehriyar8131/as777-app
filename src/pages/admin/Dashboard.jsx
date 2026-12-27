import { useEffect, useState } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { authFetch, user }  = useOutletContext()
  const navigate             = useNavigate()
  const [stats, setStats]    = useState(null)
  const [busy,  setBusy]     = useState(true)

  const load = async () => {
    setBusy(true)
    try {
      const [uRes] = await Promise.all([
        authFetch('/api/admin/users?limit=1'),
      ])
      const [u] = await Promise.all([uRes.json()])
      setStats({
        totalUsers: u.total ?? 0,
        totals:     u.totals ?? {},
      })
    } catch {
      toast.error('Failed to load stats')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  const fmtN = (n) => {
    if (!n) return '0'
    const abs = Math.abs(Math.round(n)).toLocaleString()
    return n < 0 ? `-${abs}` : abs
  }

  const cards = stats ? [
    {
      icon: 'bi-people-fill',
      label: 'Total Users',
      val: stats.totalUsers.toLocaleString(),
      color: '#5bc8f5', bg: '#5bc8f510', glow: '#5bc8f530',
      action: () => navigate('/x7k9-panel/users'),
    },
    {
      icon: 'bi-award-fill',
      label: 'Total Credit Given',
      val: fmtN(stats.totals.creditReceived),
      color: '#ffd700', bg: '#ffd70010', glow: '#ffd70030',
    },
    {
      icon: 'bi-cash-stack',
      label: 'Credit Remaining',
      val: fmtN(stats.totals.creditRemaining),
      color: '#39ff14', bg: '#39ff1410', glow: '#39ff1430',
    },
    {
      icon: 'bi-wallet2',
      label: 'Total Balance',
      val: `PKR ${fmtN(stats.totals.balance)}`,
      color: '#a78bfa', bg: '#a78bfa10', glow: '#a78bfa30',
    },
    {
      icon: 'bi-graph-up-arrow',
      label: 'Net Cash (P/L)',
      val: fmtN(stats.totals.cash),
      color: stats.totals.cash >= 0 ? '#39ff14' : '#ff6b6b',
      bg: '#ffffff08', glow: '#ffffff15',
    },
  ] : []

  return (
    <div className="dash-root">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">
            <i className="bi bi-speedometer2"></i> Dashboard
          </h1>
          <p className="dash-sub">Welcome back, {user?.username}.</p>
        </div>
        <button className="adm-refresh-btn" onClick={load} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
        </button>
      </div>

      {busy && !stats ? (
        <div className="dash-skeleton-grid">
          {[1,2,3,4,5].map(i => <div key={i} className="dash-skeleton-card"></div>)}
        </div>
      ) : (
        <>
          <div className="dash-stat-grid">
            {cards.map((c, i) => (
              <div
                key={i}
                className={`dash-stat-card${c.action ? ' clickable' : ''}`}
                style={{ '--c': c.color, '--bg': c.bg, '--glow': c.glow }}
                onClick={c.action}
              >
                <div className="dash-stat-icon">
                  <i className={`bi ${c.icon}`}></i>
                </div>
                <div className="dash-stat-body">
                  <div className="dash-stat-val">{c.val}</div>
                  <div className="dash-stat-label">{c.label}</div>
                </div>
                {c.action && <i className="bi bi-chevron-right dash-stat-arrow"></i>}
              </div>
            ))}
          </div>

          <div className="dash-section-title" style={{ marginTop: 28 }}>
            <i className="bi bi-lightning-charge-fill" style={{ color: '#ffd700' }}></i>
            Quick Actions
          </div>
          <div className="dash-quick-grid">
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/users')}>
              <div className="dash-quick-icon" style={{ background: '#5bc8f515', color: '#5bc8f5' }}>
                <i className="bi bi-people-fill"></i>
              </div>
              <span>Manage Users</span>
            </button>
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/profile')}>
              <div className="dash-quick-icon" style={{ background: '#a78bfa15', color: '#a78bfa' }}>
                <i className="bi bi-person-circle"></i>
              </div>
              <span>Profile / Password</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
