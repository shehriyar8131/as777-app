import { useEffect, useState } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { authFetch }     = useOutletContext()
  const navigate          = useNavigate()
  const [stats, setStats] = useState(null)
  const [busy, setBusy]   = useState(true)

  const load = async () => {
    setBusy(true)
    try {
      const [dRes, wRes, uRes] = await Promise.all([
        authFetch('/api/admin/pending?type=deposit'),
        authFetch('/api/admin/pending?type=withdraw'),
        authFetch('/api/admin/users?limit=1'),
      ])
      const [d, w, u] = await Promise.all([dRes.json(), wRes.json(), uRes.json()])
      setStats({
        pendingDeposits:    d.items?.length  ?? 0,
        pendingWithdrawals: w.items?.length  ?? 0,
        totalUsers:         u.total          ?? 0,
        depositAmount:      d.items?.reduce((s, t) => s + t.amount, 0) ?? 0,
        withdrawAmount:     w.items?.reduce((s, t) => s + t.amount, 0) ?? 0,
        recentDeposits:     d.items?.slice(0, 5) ?? [],
        recentWithdrawals:  w.items?.slice(0, 5) ?? [],
      })
    } catch {
      toast.error('Failed to load stats')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  const statCards = stats ? [
    {
      icon: 'bi-people-fill',
      label: 'Total Users',
      val: stats.totalUsers.toLocaleString(),
      color: '#5bc8f5',
      bg: '#5bc8f510',
      glow: '#5bc8f530',
      action: () => navigate('/x7k9-panel/users'),
    },
    {
      icon: 'bi-arrow-down-circle-fill',
      label: 'Pending Deposits',
      val: stats.pendingDeposits,
      color: '#39ff14',
      bg: '#39ff1410',
      glow: '#39ff1430',
      action: () => navigate('/x7k9-panel/deposits'),
      urgent: stats.pendingDeposits > 0,
    },
    {
      icon: 'bi-arrow-up-circle-fill',
      label: 'Pending Withdrawals',
      val: stats.pendingWithdrawals,
      color: '#ffd700',
      bg: '#ffd70010',
      glow: '#ffd70030',
      action: () => navigate('/x7k9-panel/withdrawals'),
      urgent: stats.pendingWithdrawals > 0,
    },
    {
      icon: 'bi-wallet2',
      label: 'Deposit Value',
      val: `PKR ${stats.depositAmount.toLocaleString()}`,
      color: '#a78bfa',
      bg: '#a78bfa10',
      glow: '#a78bfa30',
    },
    {
      icon: 'bi-cash-stack',
      label: 'Withdraw Value',
      val: `PKR ${stats.withdrawAmount.toLocaleString()}`,
      color: '#ff6b6b',
      bg: '#ff6b6b10',
      glow: '#ff6b6b30',
    },
  ] : []

  return (
    <div className="dash-root">

      {/* ── Header ── */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">
            <i className="bi bi-speedometer2"></i> Dashboard
          </h1>
          <p className="dash-sub">Welcome back — here's what's happening today.</p>
        </div>
        <button className="adm-refresh-btn" onClick={load} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i>
          Refresh
        </button>
      </div>

      {busy && !stats ? (
        <div className="dash-skeleton-grid">
          {[1,2,3,4,5].map(i => <div key={i} className="dash-skeleton-card"></div>)}
        </div>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div className="dash-stat-grid">
            {statCards.map((c, i) => (
              <div
                key={i}
                className={`dash-stat-card${c.action ? ' clickable' : ''}${c.urgent ? ' urgent' : ''}`}
                style={{ '--c': c.color, '--bg': c.bg, '--glow': c.glow }}
                onClick={c.action}
              >
                {c.urgent && <span className="dash-urgent-dot"></span>}
                <div className="dash-stat-icon">
                  <i className={`bi ${c.icon}`}></i>
                </div>
                <div className="dash-stat-body">
                  <div className="dash-stat-val">{c.val}</div>
                  <div className="dash-stat-label">{c.label}</div>
                </div>
                {c.action && (
                  <i className="bi bi-chevron-right dash-stat-arrow"></i>
                )}
              </div>
            ))}
          </div>

          {/* ── Quick Actions ── */}
          <div className="dash-section-title">
            <i className="bi bi-lightning-charge-fill" style={{ color: '#ffd700' }}></i>
            Quick Actions
          </div>
          <div className="dash-quick-grid">
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/deposits')}>
              <div className="dash-quick-icon" style={{ background: '#39ff1415', color: '#39ff14' }}>
                <i className="bi bi-arrow-down-circle-fill"></i>
              </div>
              <span>Review Deposits</span>
              {stats.pendingDeposits > 0 && (
                <span className="dash-quick-badge" style={{ background: '#39ff14', color: '#000' }}>
                  {stats.pendingDeposits}
                </span>
              )}
            </button>
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/withdrawals')}>
              <div className="dash-quick-icon" style={{ background: '#ffd70015', color: '#ffd700' }}>
                <i className="bi bi-arrow-up-circle-fill"></i>
              </div>
              <span>Review Withdrawals</span>
              {stats.pendingWithdrawals > 0 && (
                <span className="dash-quick-badge" style={{ background: '#ffd700', color: '#000' }}>
                  {stats.pendingWithdrawals}
                </span>
              )}
            </button>
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/users')}>
              <div className="dash-quick-icon" style={{ background: '#5bc8f515', color: '#5bc8f5' }}>
                <i className="bi bi-people-fill"></i>
              </div>
              <span>Manage Users</span>
            </button>
            <button className="dash-quick-btn" onClick={() => navigate('/x7k9-panel/settings')}>
              <div className="dash-quick-icon" style={{ background: '#a78bfa15', color: '#a78bfa' }}>
                <i className="bi bi-gear-fill"></i>
              </div>
              <span>Settings</span>
            </button>
          </div>

          {/* ── Recent Activity ── */}
          <div className="dash-two-col">

            {/* Recent Deposits */}
            <div className="dash-recent-box">
              <div className="dash-recent-header">
                <span>
                  <i className="bi bi-arrow-down-circle-fill" style={{ color: '#39ff14' }}></i>
                  Recent Pending Deposits
                </span>
                <button className="dash-see-all" onClick={() => navigate('/x7k9-panel/deposits')}>
                  See all <i className="bi bi-chevron-right"></i>
                </button>
              </div>
              {stats.recentDeposits.length === 0 ? (
                <div className="dash-no-data">
                  <i className="bi bi-inbox"></i> No pending deposits
                </div>
              ) : (
                stats.recentDeposits.map(t => (
                  <div key={t._id} className="dash-recent-row">
                    <div className="dash-recent-icon" style={{ background: '#39ff1415' }}>
                      <i className="bi bi-arrow-down" style={{ color: '#39ff14' }}></i>
                    </div>
                    <div className="dash-recent-info">
                      <span className="dash-recent-name">{t.user?.username || '—'}</span>
                      <span className="dash-recent-time">
                        {new Date(t.createdAt).toLocaleString('en-PK', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <span className="dash-recent-amt" style={{ color: '#39ff14' }}>
                      PKR {t.amount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Recent Withdrawals */}
            <div className="dash-recent-box">
              <div className="dash-recent-header">
                <span>
                  <i className="bi bi-arrow-up-circle-fill" style={{ color: '#ffd700' }}></i>
                  Recent Pending Withdrawals
                </span>
                <button className="dash-see-all" onClick={() => navigate('/x7k9-panel/withdrawals')}>
                  See all <i className="bi bi-chevron-right"></i>
                </button>
              </div>
              {stats.recentWithdrawals.length === 0 ? (
                <div className="dash-no-data">
                  <i className="bi bi-inbox"></i> No pending withdrawals
                </div>
              ) : (
                stats.recentWithdrawals.map(t => (
                  <div key={t._id} className="dash-recent-row">
                    <div className="dash-recent-icon" style={{ background: '#ffd70015' }}>
                      <i className="bi bi-arrow-up" style={{ color: '#ffd700' }}></i>
                    </div>
                    <div className="dash-recent-info">
                      <span className="dash-recent-name">{t.user?.username || '—'}</span>
                      <span className="dash-recent-time">
                        {new Date(t.createdAt).toLocaleString('en-PK', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <span className="dash-recent-amt" style={{ color: '#ffd700' }}>
                      PKR {t.amount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>

          </div>
        </>
      )}
    </div>
  )
}
