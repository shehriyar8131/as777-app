/**
 * Records.jsx — My Records
 * Full A-to-Z transaction history with tabs:
 *   All | Deposits | Withdrawals | Bonuses | Bets
 * Status filter + pagination, served by /api/users/transactions
 */
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const TABS = [
  { key: 'all',      label: 'All',        type: null },
  { key: 'deposit',  label: 'Deposits',   type: 'deposit' },
  { key: 'withdraw', label: 'Withdrawals',type: 'withdraw' },
  { key: 'bonus',    label: 'Bonuses',    type: 'bonus' },
  { key: 'bet',      label: 'Bets',       type: 'bet' },
]

const STATUSES = [
  { k:'all',      l:'All Status' },
  { k:'pending',  l:'Pending'    },
  { k:'approved', l:'Approved'   },
  { k:'rejected', l:'Rejected'   },
]

const TYPE_META = {
  deposit:  { icon:'bi-wallet2',           color:'#39ff14', label:'Deposit'  },
  withdraw: { icon:'bi-box-arrow-up',      color:'#ff6b6b', label:'Withdrawal' },
  bonus:    { icon:'bi-gift-fill',         color:'#ffd700', label:'Bonus'    },
  refund:   { icon:'bi-arrow-counterclockwise', color:'#5bc8f5', label:'Refund' },
  adjustment:{ icon:'bi-sliders',          color:'#a78bfa', label:'Adjustment' },
  bet:      { icon:'bi-dice-5-fill',       color:'#ff9f43', label:'Bet'      },
}

export default function Records() {
  const navigate = useNavigate()
  const { user, token, loading } = useAuth()

  const [tab,    setTab]    = useState('all')
  const [status, setStatus] = useState('all')
  const [page,   setPage]  = useState(1)
  const [pages,  setPages] = useState(1)
  const [total,  setTotal] = useState(0)
  const [items,  setItems] = useState([])
  const [busy,   setBusy]   = useState(true)

  useEffect(() => {
    if (loading) return
    if (!user || !token) navigate('/User/Login', { replace: true })
  }, [loading]) // eslint-disable-line

  const load = useCallback(async () => {
    if (!token) return
    setBusy(true)
    try {
      const active = TABS.find(t => t.key === tab)
      const qs = new URLSearchParams({ page, limit: 25 })
      if (active?.type) qs.set('type', active.type)
      if (status !== 'all') qs.set('status', status)
      const res  = await fetch(`${API}/api/users/transactions?${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setItems(data.items || [])
      setPages(data.pages || 1)
      setTotal(data.total || 0)
    } catch { toast.error('Failed to load records') }
    finally { setBusy(false) }
  }, [token, tab, status, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [tab, status])

  const sum = items.reduce((s, t) => s + t.amount, 0)

  const changeTab = (k) => { setTab(k); setStatus('all') }

  return (
    <main className="wdm-page">
      <div className="wdm-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left" />
        </button>
        <div className="wdm-tabs" style={{ overflowX:'auto' }}>
          {TABS.map(t => (
            <button key={t.key} className={`wdm-tab${tab === t.key ? ' active' : ''}`} onClick={() => changeTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <button className="wd-back-btn" style={{ opacity: 0.45 }}>
          <i className="bi bi-journal-text" />
        </button>
      </div>

      <div className="wdm-tab-body">
        {/* Status filter */}
        <div className="wdm-filter-row">
          {STATUSES.map(s => (
            <button key={s.k} className={`wdm-filter-chip${status===s.k?' active':''}`} onClick={() => setStatus(s.k)}>
              {s.l}
            </button>
          ))}
        </div>

        {/* Summary row */}
        <div className="wdm-total-row">
          <span style={{ color:'#888', fontSize:12 }}>
            Records <span style={{ color:'#fff', fontWeight:700 }}>({total})</span>
          </span>
          <span style={{ color:'#888', fontSize:12 }}>Page Total</span>
          <span style={{ color:'#fff', fontWeight:700, marginLeft:'auto' }}>Rs {sum.toLocaleString(undefined,{minimumFractionDigits:2})}</span>
          <button className="wdm-refresh-btn" onClick={load} style={{ marginLeft:8 }}>
            <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`} />
          </button>
        </div>

        {/* List */}
        {busy ? (
          <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}>
            <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:30, color:'#39ff14' }} />
          </div>
        ) : items.length === 0 ? (
          <div className="wdm-empty">
            <i className="bi bi-inbox-fill" style={{ fontSize:52, color:'#222', display:'block', marginBottom:14 }} />
            <div style={{ color:'#555', fontSize:13 }}>
              {tab === 'bet' ? 'No bet records yet' : 'No records found'}
            </div>
          </div>
        ) : (
          <div className="wdm-records-list">
            {items.map(t => {
              const meta = TYPE_META[t.type] || TYPE_META.adjustment
              const SC = { pending:'#ffd700', approved:'#39ff14', rejected:'#ff6b6b' }
              return (
                <div key={t._id} className="wdm-record-card">
                  <div className="wdm-record-left">
                    <span style={{
                      width:34, height:34, borderRadius:8, flexShrink:0,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      background: meta.color + '22', border:`1px solid ${meta.color}44`,
                      marginRight:8,
                    }}>
                      <i className={`bi ${meta.icon}`} style={{ color:meta.color, fontSize:16 }} />
                    </span>
                    <div>
                      <div className="wdm-record-method">
                        {meta.label}{t.reference ? ` — ${t.reference}` : ''}
                      </div>
                      <div className="wdm-record-date">
                        {new Date(t.createdAt).toLocaleString('en-PK',{ day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true })}
                        {t.method && t.method !== 'admin' ? ` · ${t.method}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="wdm-record-right">
                    <div className="wdm-record-amount" style={{ color: t.type === 'withdraw' ? '#ff6b6b' : meta.color }}>
                      {t.type === 'withdraw' ? '-' : '+'}Rs {t.amount.toLocaleString()}
                    </div>
                    <span className="wdm-status-badge" style={{ background:SC[t.status]+'22', color:SC[t.status], borderColor:SC[t.status]+'55' }}>
                      {t.status}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="adm-pagination" style={{ padding:'12px 0' }}>
            <button disabled={page <= 1} className="adm-page-btn" onClick={() => setPage(p => p - 1)}>
              <i className="bi bi-chevron-left"></i>
            </button>
            <span className="adm-page-info">Page {page} / {pages}</span>
            <button disabled={page >= pages} className="adm-page-btn" onClick={() => setPage(p => p + 1)}>
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
