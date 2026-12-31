/**
 * WithdrawMain.jsx
 * ─ 3 tabs: Request Withdrawal | Receiving Account | Withdrawal Records
 * ─ Only accessible after withdraw password is set
 * ─ Accounts stored per-user in localStorage (keyed by userId)
 * ─ Balance deducted immediately on submit; request goes to pending
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const pinFlagKey = (userId) => `wd_pin_set_${userId}`

const TABS = [
  { label: 'Receiving Account',  key: 'accounts' },
  { label: 'Withdrawal Records', key: 'records'  },
]

const METHODS = [
  { key: 'jazzcash',   label: 'JazzCash',      icon: '🧡', color: '#f97316' },
  { key: 'easypaisa',  label: 'Easypaisa',     icon: '🟢', color: '#22c55e' },
  { key: 'bank',       label: 'Bank Transfer',  icon: '🏦', color: '#3b82f6' },
]

// Per-user localStorage key so accounts don't mix between users
const acctKey = (userId) => `wdm_accounts_${userId}`

export default function WithdrawMain() {
  const navigate = useNavigate()
  const { user, token, loading, refreshBalance } = useAuth()
  const [tab, setTab] = useState(0)

  // Guard: must be logged in and must have set withdraw password
  useEffect(() => {
    if (loading) return
    if (!user || !token) { navigate('/User/Login', { replace: true }); return }
    const userId = user.id || user._id
    const pinSet = localStorage.getItem(pinFlagKey(userId)) === '1' || user.hasWithdrawPassword
    if (!pinSet) { navigate('/User/Withdraw', { replace: true }); return }
  }, [loading]) // eslint-disable-line

  if (loading || !user) return null

  // Shared accounts state — lifted so ReceivingAccount writes and RequestWithdrawal reads
  const storageKey = acctKey(user.id || user._id)

  return (
    <main className="wdm-page">

      {/* ── Top Bar with tabs */}
      <div className="wdm-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left" />
        </button>

        <div className="wdm-tabs">
          {TABS.map((t, i) => (
            <button
              key={t.key}
              className={`wdm-tab${tab === i ? ' active' : ''}`}
              onClick={() => setTab(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button className="wd-back-btn" style={{ opacity:0.45 }}>
          <i className="bi bi-headset" />
        </button>
      </div>

      {/* ── Tab panels */}
      <div className="wdm-content">
        {tab === 0 && (
          <RequestWithdrawal
            user={user}
            token={token}
            storageKey={storageKey}
            refreshBalance={refreshBalance}
            goToAccounts={() => setTab(1)}
          />
        )}
        {tab === 1 && (
          <ReceivingAccount
            storageKey={storageKey}
          />
        )}
        {tab === 2 && (
          <WithdrawalRecords token={token} />
        )}
      </div>

    </main>
  )
}

/* ══════════════════════════════════════════════════════════
   TAB 0 — Request Withdrawal
══════════════════════════════════════════════════════════ */
function RequestWithdrawal({ user, token, storageKey, refreshBalance, goToAccounts }) {
  const [method,    setMethod]   = useState('jazzcash')
  const [amount,    setAmount]   = useState('')
  const [pin,       setPin]      = useState(Array(6).fill(''))
  const [showPin,   setShowPin]  = useState(false)
  const [busy,      setBusy]     = useState(false)
  const [accounts,  setAccounts] = useState([])
  const pinRefs = useRef([])

  // Load accounts from localStorage
  const loadAccounts = useCallback(() => {
    try { setAccounts(JSON.parse(localStorage.getItem(storageKey) || '[]')) }
    catch { setAccounts([]) }
  }, [storageKey])

  useEffect(() => {
    loadAccounts()
    // Re-sync when window regains focus (user switches back from Receiving Account tab)
    window.addEventListener('focus', loadAccounts)
    return () => window.removeEventListener('focus', loadAccounts)
  }, [loadAccounts])

  // Also refresh accounts when storageKey changes (tab switches)
  useEffect(() => { loadAccounts() }, [storageKey, loadAccounts])

  const selectedAccount = accounts.find(a => a.method === method) || null

  // ── PIN handlers
  const handlePinInput = (idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...pin]; next[idx] = val.slice(-1); setPin(next)
    if (val && idx < 5) pinRefs.current[idx + 1]?.focus()
  }
  const handlePinKey = (idx, e) => {
    if (e.key === 'Backspace' && !pin[idx] && idx > 0) pinRefs.current[idx - 1]?.focus()
  }

  const submit = async () => {
    const amt = Number(amount)
    if (!selectedAccount) {
      toast.error('Add a receiving account first')
      goToAccounts()
      return
    }
    if (!amt || amt < 100)       { toast.error('Minimum withdrawal is Rs 100'); return }
    if (amt > (user.balance||0)) { toast.error('Insufficient balance'); return }
    const pinVal = pin.join('')
    if (pinVal.length < 6)       { toast.error('Enter your 6-digit withdrawal password'); return }

    setBusy(true)
    try {
      const res = await fetch(`${API}/api/withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount: amt, method, withdrawPassword: pinVal }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Failed')

      toast.success('Withdrawal request submitted! Balance updated.')
      setAmount('')
      setPin(Array(6).fill(''))
      // Immediately refresh balance so user sees deduction
      await refreshBalance?.()
    } catch (err) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  const balance = user.balance ?? 0

  return (
    <div className="wdm-tab-body">

      {/* Balance */}
      <div className="wdm-balance-row">
        <span className="wdm-balance-label">Balance &nbsp;<span style={{ color:'#39ff14' }}>₨</span></span>
        <span className="wdm-balance-val">{balance.toFixed(2)}</span>
        <button className="wdm-refresh-btn" onClick={() => refreshBalance?.()}>
          <i className="bi bi-arrow-clockwise" />
        </button>
      </div>

      {/* MAX badge */}
      <div style={{ padding:'0 14px 10px' }}>
        <span className="wdm-max-badge">MAX 99,999.00</span>
      </div>

      {/* Method selector */}
      <div className="wdm-method-row">
        <button
          className={`wdm-method-btn${method==='jazzcash'?' active':''}`}
          onClick={() => setMethod('jazzcash')}
        >
          🧡 JazzCash
        </button>
        <button
          className={`wdm-method-btn wdm-method-plain${method==='jazzcash'?'':' active'}`}
          style={{ display:'none' }}
        />
        {/* Normal withdrawal button (active style) */}
        <button className="wdm-method-btn active" style={{ pointerEvents:'none' }}>
          Normal withdrawal
        </button>
        <button
          className={`wdm-method-btn`}
          style={{ opacity:0.5 }}
          onClick={() => toast('Convert to crypto coming soon', { icon: '🔮' })}
        >
          Convert to crypto
        </button>
      </div>

      {/* Receiving account row */}
      <button
        className="wdm-account-selector"
        onClick={goToAccounts}
      >
        <span className="wdm-account-icon">
          <i className="bi bi-bank2" />
        </span>
        <span className="wdm-account-text">
          {selectedAccount
            ? `${METHODS.find(m => m.key === method)?.label || method} — ${selectedAccount.number}${selectedAccount.name ? ` (${selectedAccount.name})` : ''}`
            : 'Add withdrawal account'}
        </span>
        <i className="bi bi-chevron-right" style={{ color:'#555', marginLeft:'auto' }} />
      </button>

      {/* Amount input */}
      <div className="wdm-field-label" style={{ marginTop:16 }}>Withdrawal Amount</div>
      <div className="wdm-amount-wrap">
        <span className="wdm-rs-label">Rs</span>
        <input
          className="wdm-amount-input"
          type="number"
          min="100"
          max={balance}
          step="1"
          placeholder={selectedAccount ? 'Enter amount' : 'Add a withdrawal account before withdrawing'}
          value={amount}
          onChange={e => setAmount(e.target.value)}
          disabled={!selectedAccount}
        />
      </div>
      {/* Quick-fill balance button */}
      {selectedAccount && balance > 0 && (
        <div style={{ padding:'4px 14px 0' }}>
          <button
            className="wdm-max-fill-btn"
            onClick={() => setAmount(String(balance))}
          >
            Max: Rs {balance.toLocaleString()}
          </button>
        </div>
      )}

      {/* 6-digit withdrawal password */}
      <div className="wd-section" style={{ paddingTop:16 }}>
        <div className="wd-section-label">
          Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowPin(s => !s)}>
            <i className={`bi bi-eye${showPin ? '' : '-slash'}`} />
          </button>
        </div>
        <div className="wd-pin-row">
          {pin.map((v, i) => (
            <input
              key={i}
              ref={el => pinRefs.current[i] = el}
              className="wd-pin-box"
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={1}
              value={v}
              onChange={e => handlePinInput(i, e.target.value)}
              onKeyDown={e => handlePinKey(i, e)}
            />
          ))}
        </div>
      </div>

      {/* Confirm button */}
      <button
        className="wd-confirm-btn"
        style={{ marginTop:8, opacity: (!selectedAccount || busy) ? 0.6 : 1 }}
        onClick={submit}
        disabled={busy}
      >
        {busy
          ? <><i className="bi bi-arrow-repeat adm-spin" /> Processing…</>
          : 'Confirm withdrawal'}
      </button>

    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   TAB 1 — Receiving Account
══════════════════════════════════════════════════════════ */
function ReceivingAccount({ storageKey }) {
  const [accounts, setAccounts] = useState([])
  const [modal,    setModal]    = useState(null)  // null | method key
  const [form,     setForm]     = useState({ number:'', name:'' })
  const MAX = 46

  useEffect(() => {
    try { setAccounts(JSON.parse(localStorage.getItem(storageKey) || '[]')) }
    catch { setAccounts([]) }
  }, [storageKey])

  const persist = (updated) => {
    setAccounts(updated)
    localStorage.setItem(storageKey, JSON.stringify(updated))
  }

  const openAdd = (methodKey) => {
    const existing = accounts.find(a => a.method === methodKey)
    setForm({ number: existing?.number || '', name: existing?.name || '' })
    setModal(methodKey)
  }

  const submitAdd = () => {
    if (!form.number.trim()) { toast.error('Enter account / mobile number'); return }
    const existing = accounts.find(a => a.method === modal)
    let updated
    if (existing) {
      updated = accounts.map(a =>
        a.method === modal ? { ...a, number: form.number.trim(), name: form.name.trim() } : a
      )
    } else {
      if (accounts.length >= MAX) { toast.error(`Max ${MAX} accounts`); return }
      updated = [...accounts, { method: modal, number: form.number.trim(), name: form.name.trim() }]
    }
    persist(updated)
    toast.success('Account saved!')
    setModal(null)
  }

  const removeAccount = (methodKey) => {
    persist(accounts.filter(a => a.method !== methodKey))
    toast.success('Account removed')
  }

  return (
    <div className="wdm-tab-body">

      <div className="wdm-rec-header">
        Receiving account ({accounts.length}/{MAX})
        <button className="wdm-refresh-btn" onClick={() => {
          try { setAccounts(JSON.parse(localStorage.getItem(storageKey) || '[]')) }
          catch { setAccounts([]) }
        }}>
          <i className="bi bi-arrow-clockwise" />
        </button>
      </div>

      {METHODS.map(m => {
        const acc = accounts.find(a => a.method === m.key)
        return (
          <div key={m.key} className="wdm-method-card">
            <span
              className="wdm-method-card-icon"
              style={{ background: m.color + '22', color: m.color, border:`1px solid ${m.color}44` }}
            >
              {m.icon}
            </span>
            <div className="wdm-method-card-info">
              <div className="wdm-method-card-name">{m.label}</div>
              {acc && (
                <div className="wdm-method-card-num">
                  {acc.number}{acc.name ? ` — ${acc.name}` : ''}
                </div>
              )}
            </div>
            {acc ? (
              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                <button className="wdm-add-btn" onClick={() => openAdd(m.key)}>Edit</button>
                <button
                  className="wdm-add-btn"
                  style={{ background:'#ff6b6b18', color:'#ff6b6b', borderColor:'#ff6b6b30' }}
                  onClick={() => removeAccount(m.key)}
                >
                  <i className="bi bi-trash-fill" />
                </button>
              </div>
            ) : (
              <button className="wdm-add-btn" onClick={() => openAdd(m.key)}>Add &gt;</button>
            )}
          </div>
        )
      })}

      {/* Add / Edit modal */}
      {modal && (
        <div className="wd-modal-overlay" onClick={() => setModal(null)}>
          <div className="wd-modal" onClick={e => e.stopPropagation()}>
            <div className="wd-modal-title">
              {accounts.find(a => a.method === modal) ? 'Edit' : 'Add'}{' '}
              {METHODS.find(m => m.key === modal)?.label}
            </div>
            <div className="wd-modal-body">
              <div className="wdm-field-label">Account / Mobile Number</div>
              <div className="wd-login-field">
                <i className="bi bi-phone-fill" style={{ color:'#555' }} />
                <input
                  type="text"
                  className="wd-login-input"
                  placeholder="e.g. 03001234567"
                  value={form.number}
                  onChange={e => setForm(f => ({ ...f, number: e.target.value }))}
                  autoFocus
                />
              </div>
              <div className="wdm-field-label" style={{ marginTop:12 }}>
                Account Name <span style={{ color:'#555', fontSize:11 }}>(optional)</span>
              </div>
              <div className="wd-login-field">
                <i className="bi bi-person-fill" style={{ color:'#555' }} />
                <input
                  type="text"
                  className="wd-login-input"
                  placeholder="e.g. Ali Raza"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && submitAdd()}
                />
              </div>
            </div>
            <div className="wd-modal-footer">
              <button className="wd-modal-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button
                className="wd-confirm-btn"
                style={{ flex:1, margin:0, padding:'12px 0' }}
                onClick={submitAdd}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   TAB 2 — Withdrawal Records
══════════════════════════════════════════════════════════ */
function WithdrawalRecords({ token }) {
  const [items,        setItems]        = useState([])
  const [busy,         setBusy]         = useState(true)
  const [dateFilter,   setDateFilter]   = useState('today')
  const [statusFilter, setStatusFilter] = useState('all')
  const [total,        setTotal]        = useState(0)

  const load = useCallback(async () => {
    setBusy(true)
    try {
      const res  = await fetch(`${API}/api/withdraw/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      const all  = data.items || []

      const now            = new Date()
      const startOfDay     = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const startOfWeek    = new Date(startOfDay)
      startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay())
      const startOfMonth   = new Date(now.getFullYear(), now.getMonth(), 1)

      let filtered = all
      if (dateFilter === 'today')  filtered = all.filter(t => new Date(t.createdAt) >= startOfDay)
      if (dateFilter === 'week')   filtered = all.filter(t => new Date(t.createdAt) >= startOfWeek)
      if (dateFilter === 'month')  filtered = all.filter(t => new Date(t.createdAt) >= startOfMonth)
      if (statusFilter !== 'all')  filtered = filtered.filter(t => t.status === statusFilter)

      setItems(filtered)
      setTotal(filtered.reduce((s, t) => s + t.amount, 0))
    } catch { toast.error('Failed to load records') }
    finally { setBusy(false) }
  }, [token, dateFilter, statusFilter])

  useEffect(() => { load() }, [load])

  const STATUS_COLOR = { pending:'#ffd700', approved:'#39ff14', rejected:'#ff6b6b' }

  return (
    <div className="wdm-tab-body">

      {/* Date filters */}
      <div className="wdm-filter-row">
        {[
          { key:'today', label:'Today' },
          { key:'week',  label:'Week'  },
          { key:'month', label:'Month' },
          { key:'all',   label:'All'   },
        ].map(d => (
          <button
            key={d.key}
            className={`wdm-filter-chip${dateFilter===d.key?' active':''}`}
            onClick={() => setDateFilter(d.key)}
          >
            {d.label} {dateFilter===d.key && <i className="bi bi-chevron-down" style={{ fontSize:9 }} />}
          </button>
        ))}
      </div>

      {/* Status filters */}
      <div className="wdm-filter-row" style={{ marginTop:6 }}>
        {[
          { key:'all',      label:'All Status' },
          { key:'pending',  label:'Pending'    },
          { key:'approved', label:'Approved'   },
          { key:'rejected', label:'Rejected'   },
        ].map(s => (
          <button
            key={s.key}
            className={`wdm-filter-chip${statusFilter===s.key?' active':''}`}
            onClick={() => setStatusFilter(s.key)}
          >
            {s.label} {statusFilter===s.key && <i className="bi bi-chevron-down" style={{ fontSize:9 }} />}
          </button>
        ))}
      </div>

      {/* Total + refresh */}
      <div className="wdm-total-row">
        <span style={{ color:'#888', fontSize:12 }}>Total Withdrawal</span>
        <span style={{ color:'#fff', fontWeight:700, marginLeft:'auto' }}>
          Rs{total.toFixed(2)}
        </span>
        <button className="wdm-refresh-btn" onClick={load} style={{ marginLeft:8 }}>
          <i className="bi bi-arrow-clockwise" />
        </button>
      </div>

      {/* Records list */}
      {busy ? (
        <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}>
          <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:30, color:'#39ff14' }} />
        </div>
      ) : items.length === 0 ? (
        <div className="wdm-empty">
          <i className="bi bi-inbox-fill" style={{ fontSize:52, color:'#222', display:'block', marginBottom:14 }} />
          <div style={{ color:'#555', fontSize:13 }}>No Records</div>
          {dateFilter !== 'all' && (
            <button
              style={{ marginTop:10, background:'none', border:'none', color:'#39ff1480', fontSize:12, cursor:'pointer' }}
              onClick={() => setDateFilter('all')}
            >
              Read More
            </button>
          )}
        </div>
      ) : (
        <div className="wdm-records-list">
          {items.map(t => (
            <div key={t._id} className="wdm-record-card">
              <div className="wdm-record-left">
                <div className="wdm-record-method">
                  {METHODS.find(m => m.key === t.method)?.icon || '💸'}{' '}
                  {METHODS.find(m => m.key === t.method)?.label || t.method}
                </div>
                <div className="wdm-record-date">
                  {new Date(t.createdAt).toLocaleString('en-PK', {
                    day:'2-digit', month:'short', year:'numeric',
                    hour:'2-digit', minute:'2-digit', hour12:true,
                  })}
                </div>
              </div>
              <div className="wdm-record-right">
                <div className="wdm-record-amount">-Rs {t.amount.toLocaleString()}</div>
                <span
                  className="wdm-status-badge"
                  style={{
                    background: STATUS_COLOR[t.status] + '22',
                    color: STATUS_COLOR[t.status],
                    borderColor: STATUS_COLOR[t.status] + '55',
                  }}
                >
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}
