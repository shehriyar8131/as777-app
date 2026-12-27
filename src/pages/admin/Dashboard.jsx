import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { authFetch } = useOutletContext()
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
        pendingDeposits:    d.items?.length    ?? 0,
        pendingWithdrawals: w.items?.length    ?? 0,
        totalUsers:         u.total            ?? 0,
        depositAmount:      d.items?.reduce((s, t) => s + t.amount, 0) ?? 0,
        withdrawAmount:     w.items?.reduce((s, t) => s + t.amount, 0) ?? 0,
      })
    } catch {
      toast.error('Failed to load stats')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  const cards = stats ? [
    { icon: 'bi-people-fill',       label: 'Total Users',         val: stats.totalUsers,                              color: '#5bc8f5' },
    { icon: 'bi-arrow-down-circle', label: 'Pending Deposits',    val: stats.pendingDeposits,                         color: '#39ff14' },
    { icon: 'bi-arrow-up-circle',   label: 'Pending Withdrawals', val: stats.pendingWithdrawals,                      color: '#ffd700' },
    { icon: 'bi-currency-rupee',    label: 'Deposit Value',       val: `₨ ${stats.depositAmount.toLocaleString()}`,   color: '#a78bfa' },
    { icon: 'bi-currency-rupee',    label: 'Withdraw Value',      val: `₨ ${stats.withdrawAmount.toLocaleString()}`,  color: '#ff6b6b' },
  ] : []

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">Dashboard</h1>
        <button className="adm-refresh-btn" onClick={load} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
        </button>
      </div>

      {busy && !stats
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : (
          <div className="adm-stat-grid">
            {cards.map((c, i) => (
              <div key={i} className="adm-stat-card" style={{ '--accent': c.color }}>
                <div className="adm-stat-icon-wrap">
                  <i className={`bi ${c.icon}`} style={{ color: c.color }}></i>
                </div>
                <div className="adm-stat-info">
                  <div className="adm-stat-val">{c.val}</div>
                  <div className="adm-stat-label">{c.label}</div>
                </div>
              </div>
            ))}
          </div>
        )
      }

      <div className="adm-info-box" style={{ marginTop: 24 }}>
        <i className="bi bi-info-circle-fill" style={{ color: '#39ff14' }}></i>
        <span>Use the sidebar to manage deposits, withdrawals, and users.</span>
      </div>
    </div>
  )
}
