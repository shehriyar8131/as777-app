import { Fragment, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import './um-extra.css'

/* ── helpers ── */
const PKR = 'PKR '
const fmtN = (n, currency = false) => {
  if (n === undefined || n === null) return '—'
  const abs = Math.abs(Math.round(n)).toLocaleString()
  const str = n < 0 ? `-${abs}` : abs
  return currency ? PKR + str : str
}
const numCls = (n) => (!n ? '' : n < 0 ? 'neg' : 'pos')
const fmtDate = (d) =>
  new Date(d).toLocaleString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })

/* ══════════════════════════════════════════════════════ */
export default function Users() {
  const { authFetch, user: viewer } = useOutletContext()

  const [users,    setUsers]   = useState([])
  const [page,     setPage]    = useState(1)
  const [pages,    setPages]   = useState(1)
  const [total,    setTotal]   = useState(0)
  const [totals,   setTotals]  = useState({})
  const [busy,     setBusy]    = useState(true)
  const [search,   setSearch]  = useState('')
  const [srchTmp,  setSrchTmp] = useState('')
  const [expId,    setExpId]   = useState(null)   // expanded row id

  /* new user */
  const [newModal,  setNewModal]  = useState(false)
  const [newForm,   setNewForm]   = useState({ username:'', password:'', phone:'', sharePercent:'' })
  const [showNewPw, setShowNewPw] = useState(false)
  const [newBusy,   setNewBusy]   = useState(false)

  /* edit */
  const [editModal,  setEditModal]  = useState(null)
  const [editPw,     setEditPw]     = useState('')
  const [editShare,  setEditShare]  = useState('')
  const [showEditPw, setShowEditPw] = useState(false)
  const [editActive, setEditActive] = useState(true)
  const [editBusy,   setEditBusy]   = useState(false)

  /* C — Cash / Credit transfer modal
     txDir: 'deposit' = send to user   'withdraw' = take back from user
     txKind: 'credit' | 'cash'
  */
  const [txModal,  setTxModal]  = useState(null)
  const [txDir,    setTxDir]    = useState('deposit')
  const [txKind,   setTxKind]   = useState('credit')
  const [txAmount, setTxAmount] = useState('')
  const [txNote,   setTxNote]   = useState('')
  const [txBusy,   setTxBusy]   = useState(false)

  /* delete confirm */
  const [deleteModal, setDeleteModal] = useState(null)
  const [deleteBusy,  setDeleteBusy]  = useState(false)

  /* ledger */
  const [ledgerModal, setLedgerModal] = useState(null)
  const [ledgerItems, setLedgerItems] = useState([])
  const [ledgerBusy,  setLedgerBusy]  = useState(false)
  const [ledgerPage,  setLedgerPage]  = useState(1)
  const [ledgerPages, setLedgerPages] = useState(1)

  /* tree */
  const [treeModal, setTreeModal] = useState(null)   // { username }
  const [treeData,  setTreeData]  = useState(null)   // full tree object
  const [treeBusy,  setTreeBusy]  = useState(false)

  /* withdraw PIN */
  const [wPinModal,   setWPinModal]   = useState(null)   // user object
  const [wPinHas,     setWPinHas]     = useState(false)
  const [wPinCurrent, setWPinCurrent] = useState(null)   // plain-text current PIN
  const [wPinNew,     setWPinNew]     = useState('')
  const [wPinBusy,    setWPinBusy]    = useState(false)
  const [wPinLoading, setWPinLoading] = useState(false)
  const [wAccounts,   setWAccounts]   = useState([])     // user's saved withdraw accounts

  /* ── load ── */
  const load = async (p = page, q = search) => {
    setBusy(true)
    try {
      const qs  = q ? `&search=${encodeURIComponent(q)}` : ''
      const res = await authFetch(`/api/admin/users?page=${p}&limit=50${qs}`)
      const d   = await res.json()
      setUsers(d.users   || [])
      setPages(d.pages   || 1)
      setTotal(d.total   || 0)
      setTotals(d.totals || {})
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }
  useEffect(() => { load() }, [page, search]) // eslint-disable-line

  const doSearch = () => { setSearch(srchTmp); setPage(1) }

  /* ── create user ── */
  const submitNew = async (e) => {
    e.preventDefault()
    if (!newForm.username || !newForm.password) { toast.error('Username & password required'); return }
    if (newForm.password.length < 6)             { toast.error('Password min 6 chars'); return }
    if (!newForm.phone || !/^[0-9]{10,15}$/.test(newForm.phone.trim())) {
      toast.error('WhatsApp required (10-15 digits)'); return
    }
    setNewBusy(true)
    try {
      const res = await authFetch('/api/admin/users/create', {
        method: 'POST',
        body: JSON.stringify({
          username:     newForm.username.trim(),
          password:     newForm.password,
          phone:        newForm.phone.trim(),
          sharePercent: Number(newForm.sharePercent) || 0,
        }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(`User created: ${d.user.username}`)
      setNewModal(false)
      setNewForm({ username:'', password:'', phone:'', sharePercent:'' })
      load(1, search)
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setNewBusy(false) }
  }

  /* ── edit ── */
  const openEdit = (u) => {
    setEditModal(u); setEditPw(''); setEditShare(u.sharePercent ?? 0)
    setEditActive(u.isActive); setShowEditPw(false)
  }
  const submitEdit = async () => {
    setEditBusy(true)
    try {
      if (editPw) {
        if (editPw.length < 6) { toast.error('Password min 6 chars'); setEditBusy(false); return }
        const r = await authFetch(`/api/admin/users/${editModal._id}/password`, {
          method: 'PATCH', body: JSON.stringify({ newPassword: editPw }),
        })
        const d = await r.json()
        if (!d.success) throw new Error(d.message)
      }
      if (editActive !== editModal.isActive) {
        const r = await authFetch(`/api/admin/users/${editModal._id}/status`, {
          method: 'PATCH', body: JSON.stringify({ isActive: editActive }),
        })
        const d = await r.json()
        if (!d.success) throw new Error(d.message)
      }
      toast.success('User updated ✓')
      setUsers(prev => prev.map(u =>
        u._id === editModal._id
          ? { ...u, isActive: editActive, sharePercent: Number(editShare) || u.sharePercent }
          : u
      ))
      setEditModal(null)
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setEditBusy(false) }
  }

  /* ── C button: open transfer modal ── */
  const openTransfer = (u) => {
    setTxModal(u); setTxDir('deposit'); setTxKind('credit')
    setTxAmount(''); setTxNote('')
  }

  /* ── submit transfer ── */
  const submitTransfer = async () => {
    const amt = Number(txAmount)
    if (!amt || amt <= 0) { toast.error('Enter a valid amount'); return }
    setTxBusy(true)
    try {
      let res
      if (txDir === 'deposit') {
        // Send credit or cash TO user
        res = await authFetch(`/api/admin/users/${txModal._id}/transfer`, {
          method: 'POST',
          body: JSON.stringify({ transferType: txKind, amount: amt, note: txNote }),
        })
      } else {
        // Withdraw credit or cash FROM user
        res = await authFetch(`/api/admin/users/${txModal._id}/credit-withdraw`, {
          method: 'POST',
          body: JSON.stringify({ withdrawType: txKind, amount: amt, note: txNote }),
        })
      }
      const d = await res.json()
      if (!d.success) throw new Error(d.message || 'Request failed')
      toast.success(`${txKind === 'credit' ? 'Credit' : 'Cash'} ${txDir === 'deposit' ? 'sent' : 'withdrawn'} ✓`)
      // Update the local user row immediately
      setUsers(prev => prev.map(u => {
        if (u._id !== txModal._id) return u
        const updated = { ...u }
        if (txDir === 'deposit') {
          if (txKind === 'credit') {
            updated.creditReceived  = (u.creditReceived  ?? 0) + Number(txAmount)
            updated.creditRemaining = (u.creditRemaining ?? 0) + Number(txAmount)
            // balance NOT touched — credit is limit only
          } else {
            updated.balance = (u.balance ?? 0) + Number(txAmount)
          }
        } else {
          if (txKind === 'credit') {
            updated.creditReceived  = (u.creditReceived  ?? 0) - Number(txAmount)
            updated.creditRemaining = (u.creditRemaining ?? 0) - Number(txAmount)
            // balance NOT touched
          } else {
            // cash withdraw: balance only
            updated.balance = (u.balance ?? 0) - Number(txAmount)
          }
        }
        return updated
      }))
      setTxModal(null)
    } catch (err) { toast.error(err.message || 'Transfer failed') }
    finally { setTxBusy(false) }
  }

  /* ── ledger ── */
  const openLedger = async (u, p = 1) => {
    setLedgerModal(u); setLedgerBusy(true); setLedgerPage(p)
    try {
      const res = await authFetch(`/api/admin/users/${u._id}/credit-history?page=${p}&limit=20`)
      const d   = await res.json()
      setLedgerItems(d.items || [])
      setLedgerPages(d.pages || 1)
    } catch { toast.error('Ledger load failed') }
    finally { setLedgerBusy(false) }
  }

  /* ── referral tree ── */
  const openTree = async (u) => {
    setTreeModal(u); setTreeData(null); setTreeBusy(true)
    try {
      const res = await authFetch(`/api/admin/users/${u._id}/tree`)
      const d   = await res.json()
      if (!d.success) throw new Error(d.message)
      setTreeData(d.tree)
    } catch (err) { toast.error(err.message || 'Tree load failed') }
    finally { setTreeBusy(false) }
  }

  /* ── withdraw PIN ── */
  const openWPin = async (u) => {
    setWPinModal(u); setWPinNew(''); setWPinCurrent(null); setWAccounts([]); setWPinLoading(true)
    try {
      const [pinRes, accRes] = await Promise.all([
        authFetch(`/api/admin/users/${u._id}/withdraw-pin`),
        authFetch(`/api/admin/users/${u._id}/withdraw-accounts`),
      ])
      const pinData = await pinRes.json()
      const accData = await accRes.json()
      if (!pinData.success) throw new Error(pinData.message)
      setWPinHas(pinData.hasPin)
      setWPinCurrent(pinData.pin || null)
      setWAccounts(accData.accounts || [])
    } catch (err) { toast.error(err.message || 'Failed to load') }
    finally { setWPinLoading(false) }
  }

  const submitWPin = async () => {
    if (!/^[0-9]{6}$/.test(wPinNew)) { toast.error('PIN must be exactly 6 digits'); return }
    setWPinBusy(true)
    try {
      const res = await authFetch(`/api/admin/users/${wPinModal._id}/withdraw-pin`, {
        method: 'PATCH',
        body: JSON.stringify({ pin: wPinNew }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Withdraw PIN updated ✓')
      setWPinHas(true)
      setWPinCurrent(wPinNew)
      setWPinNew('')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setWPinBusy(false) }
  }

  const deleteWPin = async () => {
    setWPinBusy(true)
    try {
      const res = await authFetch(`/api/admin/users/${wPinModal._id}/withdraw-pin`, { method: 'DELETE' })
      const d   = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Withdraw PIN removed')
      setWPinHas(false)
      setWPinCurrent(null)
      setWPinNew('')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setWPinBusy(false) }
  }

  /* ── toggle active inline ── */
  const toggleStatus = async (u) => {
    try {
      const r = await authFetch(`/api/admin/users/${u._id}/status`, {
        method: 'PATCH', body: JSON.stringify({ isActive: !u.isActive }),
      })
      const d = await r.json()
      if (!d.success) throw new Error(d.message)
      setUsers(prev => prev.map(x => x._id === u._id ? { ...x, isActive: !u.isActive } : x))
      toast.success(u.isActive ? 'User deactivated' : 'User activated')
    } catch (err) { toast.error(err.message) }
  }

  /* ── delete user ── */
  const submitDelete = async () => {
    setDeleteBusy(true)
    try {
      const r = await authFetch(`/api/admin/users/${deleteModal._id}`, { method: 'DELETE' })
      const d = await r.json()
      if (!d.success) throw new Error(d.message)
      toast.success(`"${deleteModal.username}" deleted`)
      setDeleteModal(null)
      setUsers(prev => prev.filter(u => u._id !== deleteModal._id))
      setTotal(t => t - 1)
    } catch (err) { toast.error(err.message || 'Delete failed') }
    finally { setDeleteBusy(false) }
  }

  /* ══════════════════ RENDER ══════════════════ */
  return (
    <div className="users-root">

      {/* Header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-funnel-fill" style={{ color:'#39ff14' }}></i>
          {viewer?.username} — Clients List
          <span className="adm-count-badge">{total}</span>
        </h1>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <button className="adm-refresh-btn" onClick={() => load(page, search)} disabled={busy}>
            <i className={`bi bi-arrow-clockwise${busy?' adm-spin':''}`}></i> Refresh
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="um-stats-bar">
        <div className="um-stat">
          <div className="um-stat-label">Credit Received</div>
          <div className="um-stat-val pos">{fmtN(totals.creditReceived, true)}</div>
        </div>
        <div className="um-stat">
          <div className="um-stat-label">Credit Remaining</div>
          <div className={`um-stat-val ${numCls(totals.creditRemaining)}`}>{fmtN(totals.creditRemaining, true)}</div>
        </div>
        <div className="um-stat">
          <div className="um-stat-label">Cash</div>
          <div className={`um-stat-val ${numCls(totals.cash)}`}>{fmtN(totals.cash, true)}</div>
        </div>
        <div className="um-stat">
          <div className="um-stat-label">P/L Downline</div>
          <div className={`um-stat-val ${numCls(totals.cash)}`}>{fmtN(totals.cash, true)}</div>
        </div>
        <div className="um-stat">
          <div className="um-stat-label">Balance UpLine</div>
          <div className={`um-stat-val ${numCls(-(totals.balance??0))}`}>{fmtN(-(totals.balance??0), true)}</div>
        </div>
        <div className="um-stat">
          <div className="um-stat-label">Users</div>
          <div className="um-stat-val">{total}</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="um-toolbar">
        <button className="users-new-btn" onClick={() => setNewModal(true)}>
          <i className="bi bi-plus-lg"></i> New User
        </button>
        <div className="um-search-row">
          <input className="um-search-input" placeholder="Username"
            value={srchTmp} onChange={e => setSrchTmp(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doSearch()} />
          <button className="um-search-btn" onClick={doSearch}>
            <i className="bi bi-search"></i> Search
          </button>
        </div>
        <div className="um-legend">
          <span className="um-leg um-leg-c">C</span><span>Cash/Credit</span>
          <span className="um-leg um-leg-e"><i className="bi bi-pencil-fill"></i></span><span>Edit</span>
          <span className="um-leg um-leg-l">L</span><span>Ledger</span>
          <span className="um-leg um-leg-w">W</span><span>Withdraw PIN/Accounts</span>
          <span className="um-leg um-leg-a">A</span><span>Active</span>
          <span className="um-leg um-leg-d">D</span><span>InActive</span>
        </div>
      </div>

      {/* Table */}
      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : users.length === 0
          ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No users found</span></div>
          : (
            <>
              <div className="um-table-wrap">
                <table className="um-table">
                  <thead>
                    <tr>
                      {/* info button col — always visible on mobile */}
                      <th className="um-exp-th"></th>
                      <th>Username</th>
                      <th className="um-hide">Type</th>
                      <th className="um-hide">Credit</th>
                      <th className="um-hide">Balance</th>
                      <th className="um-hide">Client (P/L)</th>
                      <th className="um-hide">Share</th>
                      <th className="um-hide">Exposure</th>
                      <th className="um-hide">Avail. Balance</th>
                      <th>Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const open    = expId === u._id
                      const isAdmin = ['admin','main_account'].includes(u.role)
                      return (
                        <Fragment key={u._id}>
                          <tr>
                            {/* ── info (i) button — mobile only ── */}
                            <td className="um-exp-td">
                              <button
                                type="button"
                                className={`um-info-btn${open ? ' open' : ''}`}
                                onClick={() => setExpId(open ? null : u._id)}
                                aria-label="Details"
                              >
                                i
                              </button>
                            </td>

                            {/* Username */}
                            <td>
                              <span className={`um-uname${isAdmin ? ' um-uname-admin' : ''}`}>
                                {u.username}
                              </span>
                            </td>

                            {/* hidden on small screens */}
                            <td className="um-hide"><span className="um-type">{isAdmin ? 'Admin' : 'Bettor'}</span></td>
                            <td className="um-hide"><span className={`um-num ${numCls(u.creditReceived)}`}>{fmtN(u.creditReceived, true)}</span></td>
                            <td className="um-hide"><span className="um-num">{fmtN(u.balance, true)}</span></td>
                            <td className="um-hide"><span className={`um-num ${numCls(u._cash)}`}>{fmtN(u._cash, true)}</span></td>
                            <td className="um-hide"><span className="um-num">{u.sharePercent ?? 0}</span></td>
                            <td className="um-hide"><span className={`um-num ${numCls(u._exposure)}`}>{fmtN(u._exposure, true)}</span></td>
                            <td className="um-hide"><span className={`um-num ${numCls(u._availableBalance)}`}>{fmtN(u._availableBalance, true)}</span></td>

                            {/* Options */}
                            <td>
                              <div className="um-options">
                                <button className="um-btn um-btn-c" title="Cash / Credit" onClick={() => openTransfer(u)}>C</button>
                                <button className="um-btn um-btn-e" title="Edit" onClick={() => openEdit(u)}>
                                  <i className="bi bi-pencil-fill"></i>
                                </button>
                                <button className="um-btn um-btn-l" title="Ledger" onClick={() => openLedger(u)}>L</button>
                                <button className="um-btn um-btn-tree" title="View Referral Tree" onClick={() => openTree(u)}>
                                  <i className="bi bi-diagram-3-fill"></i>
                                </button>
                                <button className="um-btn um-btn-w" title="Withdraw PIN &amp; Accounts" onClick={() => openWPin(u)}>W</button>
                                <button
                                  className={`um-btn ${u.isActive ? 'um-btn-a' : 'um-btn-d'}`}
                                  title={u.isActive ? 'Active — click to deactivate' : 'Inactive — click to activate'}
                                  onClick={() => toggleStatus(u)}
                                >
                                  {u.isActive ? 'A' : 'D'}
                                </button>
                                {!isAdmin && (
                                  <button className="um-btn um-btn-del" title="Delete user"
                                    onClick={() => setDeleteModal(u)}>
                                    <i className="bi bi-trash-fill"></i>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* ── Detail row (shows on mobile when "i" clicked) ── */}
                          {open && (
                            <tr className="um-detail-row">
                              <td colSpan={10}>
                                <div className="um-detail-box">
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Type</span>
                                    <span className="um-type">{isAdmin ? 'Admin' : 'Bettor'}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">WhatsApp</span>
                                    <span style={{ color:'#ccc' }}>{u.phone || '—'}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Credit</span>
                                    <span className={`um-num ${numCls(u.creditReceived)}`}>{fmtN(u.creditReceived, true)}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Balance</span>
                                    <span className="um-num">{fmtN(u.balance, true)}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Client P/L</span>
                                    <span className={`um-num ${numCls(u._cash)}`}>{fmtN(u._cash, true)}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Share %</span>
                                    <span className="um-num">{u.sharePercent ?? 0}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Exposure</span>
                                    <span className={`um-num ${numCls(u._exposure)}`}>{fmtN(u._exposure, true)}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Avail. Bal</span>
                                    <span className={`um-num ${numCls(u._availableBalance)}`}>{fmtN(u._availableBalance, true)}</span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Status</span>
                                    <span className={`adm-badge ${u.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}>
                                      {u.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                  </div>
                                  <div className="um-detail-item">
                                    <span className="um-detail-lbl">Registered</span>
                                    <span style={{ fontSize:11, color:'#888' }}>{fmtDate(u.createdAt)}</span>
                                  </div>
                                  <div className="um-detail-item um-detail-actions">
                                    <button className="um-btn um-btn-c" onClick={() => openTransfer(u)}>C</button>
                                    <button className="um-btn um-btn-e" onClick={() => openEdit(u)}><i className="bi bi-pencil-fill"></i></button>
                                    <button className="um-btn um-btn-l" onClick={() => openLedger(u)}>L</button>
                                    <button className="um-btn um-btn-tree" title="View Referral Tree" onClick={() => openTree(u)}>
                                      <i className="bi bi-diagram-3-fill"></i>
                                    </button>
                                    <button className="um-btn um-btn-w" title="Withdraw PIN &amp; Accounts" onClick={() => openWPin(u)}>W</button>
                                    <button className={`um-btn ${u.isActive ? 'um-btn-a' : 'um-btn-d'}`} onClick={() => toggleStatus(u)}>
                                      {u.isActive ? 'A' : 'D'}
                                    </button>
                                    {!isAdmin && (
                                      <button className="um-btn um-btn-del" onClick={() => setDeleteModal(u)}>
                                        <i className="bi bi-trash-fill"></i>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="adm-pagination">
                <button disabled={page<=1} onClick={() => setPage(p=>p-1)} className="adm-page-btn">
                  <i className="bi bi-chevron-left"></i>
                </button>
                <span className="adm-page-info">Page {page} / {pages}</span>
                <button disabled={page>=pages} onClick={() => setPage(p=>p+1)} className="adm-page-btn">
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </>
          )
      }

      {/* ══════════ NEW USER MODAL ══════════ */}
      {newModal && (
        <div className="users-modal-overlay" onClick={() => setNewModal(false)}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon"><i className="bi bi-person-plus-fill"></i></div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>New User</div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>Create a user account</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setNewModal(false)}><i className="bi bi-x-lg"></i></button>
            </div>
            <form onSubmit={submitNew} autoComplete="off" noValidate>
              <div className="users-modal-body">
                <div className="users-field-label">Username</div>
                <div className="adm-field">
                  <i className="bi bi-person-fill adm-field-icon"></i>
                  <input className="adm-input" type="text" placeholder="Enter username"
                    value={newForm.username} onChange={e=>setNewForm(f=>({...f,username:e.target.value}))} autoComplete="new-password" />
                </div>
                <div className="users-field-label">Password</div>
                <div className="adm-field">
                  <i className="bi bi-lock-fill adm-field-icon"></i>
                  <input className="adm-input" type={showNewPw?'text':'password'} placeholder="Min 6 characters"
                    value={newForm.password} onChange={e=>setNewForm(f=>({...f,password:e.target.value}))} autoComplete="new-password" />
                  <button type="button" className="adm-eye" onClick={()=>setShowNewPw(s=>!s)}>
                    <i className={`bi bi-eye${showNewPw?'':'-slash'}`}></i>
                  </button>
                </div>
                <div className="users-field-label">
                  WhatsApp <span style={{ color:'#ff6b6b', textTransform:'none' }}>*</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-whatsapp adm-field-icon" style={{ color:'#25d366' }}></i>
                  <input className="adm-input" type="tel" placeholder="e.g. 03001234567"
                    value={newForm.phone} onChange={e=>setNewForm(f=>({...f,phone:e.target.value}))} />
                </div>
              </div>
              <div className="users-modal-footer">
                <button type="button" className="adm-btn-neutral" onClick={() => setNewModal(false)}>Cancel</button>
                <button type="submit" className="users-create-btn" disabled={newBusy}>
                  {newBusy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Creating…</> : <><i className="bi bi-check-lg"></i> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ EDIT MODAL ══════════ */}
      {editModal && (
        <div className="users-modal-overlay" onClick={() => setEditModal(null)}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#5bc8f520', color:'#5bc8f5', borderColor:'#5bc8f530' }}>
                  <i className="bi bi-pencil-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Edit — {editModal.username}</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setEditModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <div className="users-field-label">WhatsApp</div>
              <div className="adm-field">
                <i className="bi bi-whatsapp adm-field-icon" style={{ color:'#25d366' }}></i>
                <input className="adm-input" type="tel" value={editModal.phone || '—'} readOnly
                  style={{ color:'#aaa', cursor:'default' }} />
              </div>
              <div className="users-field-label" style={{ marginTop:16 }}>New Password <span style={{ color:'#555', textTransform:'none' }}>(blank = keep)</span></div>
              <div className="adm-field">
                <i className="bi bi-lock-fill adm-field-icon"></i>
                <input className="adm-input" type={showEditPw?'text':'password'} placeholder="New password"
                  value={editPw} onChange={e=>setEditPw(e.target.value)} autoComplete="new-password" />
                <button type="button" className="adm-eye" onClick={()=>setShowEditPw(s=>!s)}>
                  <i className={`bi bi-eye${showEditPw?'':'-slash'}`}></i>
                </button>
              </div>
              <div className="users-field-label" style={{ marginTop:16 }}>Status</div>
              <div className="users-status-toggle">
                <button type="button" className={`users-status-btn${editActive?' status-active':''}`} onClick={()=>setEditActive(true)}>
                  <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> Active
                </button>
                <button type="button" className={`users-status-btn${!editActive?' status-inactive':''}`} onClick={()=>setEditActive(false)}>
                  <i className="bi bi-circle" style={{ fontSize:9 }}></i> Inactive
                </button>
              </div>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="users-create-btn" disabled={editBusy} onClick={submitEdit}
                style={{ background:'linear-gradient(135deg,#5bc8f5,#1a7a9a)', boxShadow:'0 0 14px #5bc8f530' }}>
                {editBusy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</> : <><i className="bi bi-check-lg"></i> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ C — CASH / CREDIT MODAL ══════════ */}
      {txModal && (
        <div className="users-modal-overlay" onClick={() => setTxModal(null)}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ffd70020', color:'#ffd700', borderColor:'#ffd70030' }}>
                  C
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Cash / Credit — {txModal.username}</div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>Deposit or Withdraw</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setTxModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>

            <div className="users-modal-body">

              {/* Row 1: Deposit / Withdraw */}
              <div className="users-field-label">Direction</div>
              <div className="users-type-toggle" style={{ gridTemplateColumns:'1fr 1fr' }}>
                <button type="button"
                  className={`users-type-btn${txDir==='deposit'?' active-user':''}`}
                  onClick={()=>setTxDir('deposit')}>
                  <i className="bi bi-arrow-down-circle-fill"></i> Deposit
                </button>
                <button type="button"
                  className={`users-type-btn${txDir==='withdraw'?' active-company':''}`}
                  onClick={()=>setTxDir('withdraw')}>
                  <i className="bi bi-arrow-up-circle-fill"></i> Withdraw
                </button>
              </div>

              {/* Row 2: Credit / Cash */}
              <div className="users-field-label" style={{ marginTop:14 }}>Type</div>
              <div className="users-type-toggle" style={{ gridTemplateColumns:'1fr 1fr' }}>
                <button type="button"
                  className={`users-type-btn${txKind==='credit'?' active-company':''}`}
                  onClick={()=>setTxKind('credit')}>
                  <i className="bi bi-award-fill"></i> Credit
                </button>
                <button type="button"
                  className={`users-type-btn${txKind==='cash'?' active-agent':''}`}
                  onClick={()=>setTxKind('cash')}>
                  <i className="bi bi-cash-coin"></i> Cash
                </button>
              </div>

              {/* Info */}
              <div className="users-tx-info" style={{ marginTop:10 }}>
                {txDir==='deposit' && txKind==='credit' && <><i className="bi bi-info-circle" style={{ color:'#ffd700' }}></i> Gives credit limit (chip). Does <b>not</b> add real cash balance.</>}
                {txDir==='deposit' && txKind==='cash'   && <><i className="bi bi-info-circle" style={{ color:'#5bc8f5' }}></i> Adds real cash balance to this account.</>}
                {txDir==='withdraw' && txKind==='credit' && (
                  <>
                    <i className="bi bi-info-circle" style={{ color:'#ffd700' }}></i>
                    Takes back credit limit only (does <b>not</b> touch cash balance).
                    Max: <b style={{color:'#39ff14'}}>PKR {(txModal.creditRemaining ?? 0).toLocaleString()}</b>
                  </>
                )}
                {txDir==='withdraw' && txKind==='cash' && (
                  <>
                    <i className="bi bi-info-circle" style={{ color:'#ff6b6b' }}></i>
                    Withdraws real cash balance only. Credit is separate.
                    Max: <b style={{color:'#39ff14'}}>PKR {(txModal.balance ?? 0).toLocaleString()}</b>
                  </>
                )}
              </div>

              {/* Amount */}
              <div className="users-field-label" style={{ marginTop:16 }}>Amount</div>
              <div className="adm-field">
                <i className="bi bi-coin adm-field-icon" style={{ color:'#39ff14' }}></i>
                <input className="adm-input" type="number" min="1" placeholder="Enter amount"
                  value={txAmount} onChange={e=>setTxAmount(e.target.value)} />
              </div>
              {/* Quick max button */}
              {txDir === 'withdraw' && (
                <div style={{ marginTop:4, display:'flex', gap:8, flexWrap:'wrap' }}>
                  {txKind === 'credit' && (txModal.creditRemaining ?? 0) > 0 && (
                    <button type="button" className="um-search-btn" style={{ padding:'4px 10px', fontSize:11 }}
                      onClick={() => setTxAmount(String(txModal.creditRemaining ?? 0))}>
                      Max: PKR {(txModal.creditRemaining ?? 0).toLocaleString()}
                    </button>
                  )}
                  {txKind === 'cash' && (txModal.balance ?? 0) > 0 && (
                    <button type="button" className="um-search-btn" style={{ padding:'4px 10px', fontSize:11 }}
                      onClick={() => setTxAmount(String(txModal.balance ?? 0))}>
                      Max: PKR {(txModal.balance ?? 0).toLocaleString()}
                    </button>
                  )}
                </div>
              )}

              {/* Note */}
              <div className="users-field-label">Note <span style={{ color:'#555', textTransform:'none' }}>(optional)</span></div>
              <div className="adm-field">
                <i className="bi bi-chat-left-text adm-field-icon"></i>
                <input className="adm-input" type="text" placeholder="e.g. Weekly top-up"
                  value={txNote} onChange={e=>setTxNote(e.target.value)} />
              </div>

              {/* Current stats */}
              <div className="users-tx-stats">
                <div className="users-tx-stat">
                  <span>Credit Received</span>
                  <span style={{ color:'#39ff14' }}>{fmtN(txModal.creditReceived, true)}</span>
                </div>
                <div className="users-tx-stat">
                  <span>Credit Remaining</span>
                  <span style={{ color:'#ffd700' }}>{fmtN(txModal.creditRemaining, true)}</span>
                </div>
                <div className="users-tx-stat">
                  <span>Cash Balance</span>
                  <span style={{ color:'#5bc8f5' }}>{fmtN(txModal.balance, true)}</span>
                </div>
              </div>
            </div>

            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setTxModal(null)}>Cancel</button>
              <button className="users-create-btn" disabled={txBusy} onClick={submitTransfer}
                style={{
                  background: txDir==='deposit'
                    ? 'linear-gradient(135deg,#39ff14,#1a7a1a)'
                    : 'linear-gradient(135deg,#ff6b6b,#9a1a1a)',
                  boxShadow: txDir==='deposit' ? '0 0 14px #39ff1430' : '0 0 14px #ff6b6b30',
                  color:'#000',
                }}>
                {txBusy
                  ? <><i className="bi bi-arrow-repeat adm-spin"></i> Processing…</>
                  : txDir==='deposit'
                    ? <><i className="bi bi-arrow-down-circle-fill"></i> Deposit {txKind==='credit'?'Credit':'Cash'}</>
                    : <><i className="bi bi-arrow-up-circle-fill"></i> Withdraw {txKind==='credit'?'Credit':'Cash'}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ L — LEDGER MODAL ══════════ */}
      {ledgerModal && (
        <div className="users-modal-overlay" onClick={() => setLedgerModal(null)}>
          <div className="users-modal" style={{ maxWidth:680 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#39ff1420', color:'#39ff14', borderColor:'#39ff1430' }}>
                  <i className="bi bi-journal-text"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Ledger — {ledgerModal.username}</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setLedgerModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body" style={{ padding:'0 0 4px' }}>
              {ledgerBusy
                ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
                : ledgerItems.length === 0
                  ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No transactions</span></div>
                  : (
                    <div className="adm-table-wrap" style={{ borderRadius:0, border:'none' }}>
                      <table className="adm-table" style={{ fontSize:12 }}>
                        <thead>
                          <tr>
                            <th>Date</th><th>Type</th><th>Dir</th><th>From</th><th>To</th><th>Amount</th><th>Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ledgerItems.map((t) => (
                            <tr key={t._id}>
                              <td style={{ color:'#555', whiteSpace:'nowrap' }}>{new Date(t.createdAt).toLocaleDateString('en-PK')}</td>
                              <td>
                                <span className={`adm-badge ${t.type==='credit'?'adm-badge-yellow':'adm-badge-blue'}`}>
                                  {t.type}
                                </span>
                              </td>
                              <td>
                                <span className={`adm-badge ${t.amount>0?'adm-badge-green':'adm-badge-red'}`}>
                                  {t.amount > 0 ? 'deposit' : 'withdraw'}
                                </span>
                              </td>
                              <td style={{ color:'#aaa' }}>{t.from?.username || '—'}</td>
                              <td style={{ color:'#aaa' }}>{t.to?.username   || '—'}</td>
                              <td style={{ color:'#39ff14', fontWeight:700 }}>{fmtN(Math.abs(t.amount), true)}</td>
                              <td style={{ color:'#555' }}>{t.note || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
              }
              {ledgerPages > 1 && (
                <div className="adm-pagination" style={{ padding:'8px 16px' }}>
                  <button disabled={ledgerPage<=1} className="adm-page-btn" onClick={() => openLedger(ledgerModal, ledgerPage-1)}>
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <span className="adm-page-info">{ledgerPage} / {ledgerPages}</span>
                  <button disabled={ledgerPage>=ledgerPages} className="adm-page-btn" onClick={() => openLedger(ledgerModal, ledgerPage+1)}>
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ DELETE CONFIRM MODAL ══════════ */}
      {deleteModal && (
        <div className="users-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="users-modal" style={{ maxWidth:420 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ff6b6b20', color:'#ff6b6b', borderColor:'#ff6b6b30' }}>
                  <i className="bi bi-trash-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Delete User</div>
                  <div style={{ fontSize:12, color:'#888', marginTop:2 }}>This action cannot be undone</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setDeleteModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <div style={{
                padding: '16px', borderRadius: '10px', background: '#ff6b6b10',
                border: '1px solid #ff6b6b30', textAlign: 'center',
              }}>
                <i className="bi bi-exclamation-triangle-fill" style={{ color:'#ff6b6b', fontSize:32, display:'block', marginBottom:10 }}></i>
                <div style={{ color:'#fff', fontWeight:700, fontSize:15, marginBottom:6 }}>
                  Delete "{deleteModal.username}"?
                </div>
                <div style={{ color:'#888', fontSize:12 }}>
                  All their transactions and credit history will also be deleted permanently.
                </div>
              </div>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setDeleteModal(null)}>Cancel</button>
              <button
                className="users-create-btn"
                disabled={deleteBusy}
                onClick={submitDelete}
                style={{ background:'linear-gradient(135deg,#ff6b6b,#9a1a1a)', boxShadow:'0 0 14px #ff6b6b30', color:'#fff' }}
              >
                {deleteBusy
                  ? <><i className="bi bi-arrow-repeat adm-spin"></i> Deleting…</>
                  : <><i className="bi bi-trash-fill"></i> Yes, Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ REFERRAL TREE MODAL ══════════ */}
      {treeModal && (
        <div className="users-modal-overlay" onClick={() => setTreeModal(null)}>
          <div className="users-modal um-tree-modal" onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#a78bfa20', color:'#a78bfa', borderColor:'#a78bfa30' }}>
                  <i className="bi bi-diagram-3-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>
                    Referral Tree — {treeModal.username}
                  </div>
                  {treeData && (
                    <div style={{ fontSize:12, color:'#555', marginTop:2 }}>
                      Total descendants: <b style={{ color:'#a78bfa' }}>{treeData.totalDescendants}</b>
                    </div>
                  )}
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setTreeModal(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <div className="users-modal-body um-tree-body">
              {treeBusy
                ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
                : !treeData
                  ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No data</span></div>
                  : <TreeNode node={treeData} isRoot />
              }
            </div>
          </div>
        </div>
      )}

      {/* ══════════ W — WITHDRAW PIN + ACCOUNTS MODAL ══════════ */}
      {wPinModal && (
        <div className="users-modal-overlay" onClick={() => setWPinModal(null)}>
          <div className="users-modal" style={{ maxWidth:460 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#f9731620', color:'#f97316', borderColor:'#f9731630' }}>W</div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Withdraw — {wPinModal.username}</div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>
                    {wPinLoading ? 'Loading…' : wPinHas
                      ? <span>✅ PIN: <span style={{ color:'#f97316', fontWeight:700, letterSpacing:3, fontFamily:'monospace' }}>{wPinCurrent ?? '••••••'}</span></span>
                      : '❌ No PIN set'
                    }
                  </div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setWPinModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>

            <div className="users-modal-body">
              {wPinLoading
                ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
                : (
                  <>
                    {/* ── Current PIN display ── */}
                    <div style={{ background:'#f9731610', border:'1px solid #f9731630', borderRadius:10, padding:'12px 14px', marginBottom:14 }}>
                      <div style={{ fontSize:11, color:'#f97316', fontWeight:700, marginBottom:6, textTransform:'uppercase', letterSpacing:1 }}>
                        <i className="bi bi-lock-fill" style={{ marginRight:5 }}></i>Current Withdrawal PIN
                      </div>
                      {wPinHas
                        ? (
                          <div style={{ fontSize:28, fontWeight:900, letterSpacing:12, color:'#fff', fontFamily:'monospace' }}>
                            {wPinCurrent ?? '——————'}
                          </div>
                        )
                        : (
                          <div style={{ fontSize:13, color:'#555', fontStyle:'italic' }}>No PIN set yet</div>
                        )
                      }
                    </div>

                    {/* ── Set new PIN ── */}
                    <div className="users-field-label">Set New 6-Digit PIN</div>
                    <div className="adm-field">
                      <i className="bi bi-lock-fill adm-field-icon" style={{ color:'#f97316' }}></i>
                      <input className="adm-input" type="text" inputMode="numeric" maxLength={6}
                        placeholder="Enter 6 digits" value={wPinNew}
                        onChange={e => setWPinNew(e.target.value.replace(/\D/g,'').slice(0,6))} />
                    </div>

                    {/* ── Receiving Accounts section ── */}
                    <div style={{ marginTop:20, marginBottom:6, fontWeight:700, fontSize:13, color:'#fff' }}>
                      <i className="bi bi-bank2" style={{ color:'#5bc8f5', marginRight:6 }}></i>
                      Receiving Accounts ({wAccounts.length})
                    </div>
                    {wAccounts.length === 0 ? (
                      <div style={{ fontSize:12, color:'#555', padding:'10px 0' }}>No accounts added yet</div>
                    ) : (
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {wAccounts.map((acc, i) => (
                          <div key={i} style={{
                            background:'#0d0d0d', border:'1px solid #1e1e1e', borderRadius:10,
                            padding:'10px 14px', fontSize:13,
                          }}>
                            <span style={{ color:'#5bc8f5', fontWeight:700, textTransform:'capitalize', marginRight:8 }}>
                              {acc.method === 'jazzcash' ? 'JazzCash' : acc.method === 'easypaisa' ? 'Easypaisa' : 'Bank Transfer'}
                            </span>
                            {acc.bankName && <span style={{ color:'#ffd700', marginRight:8 }}>{acc.bankName}</span>}
                            <span style={{ color:'#fff' }}>{acc.number}</span>
                            {acc.name && <span style={{ color:'#888', marginLeft:6 }}>({acc.name})</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )
              }
            </div>

            <div className="users-modal-footer" style={{ gap:8 }}>
              <button className="adm-btn-neutral" onClick={() => setWPinModal(null)}>Cancel</button>
              {wPinHas && (
                <button className="users-create-btn" disabled={wPinBusy} onClick={deleteWPin}
                  style={{ background:'linear-gradient(135deg,#ff6b6b,#9a1a1a)', boxShadow:'0 0 14px #ff6b6b30', color:'#fff' }}>
                  {wPinBusy ? <i className="bi bi-arrow-repeat adm-spin"></i> : <><i className="bi bi-trash-fill"></i> Remove PIN</>}
                </button>
              )}
              <button
                className="users-create-btn"
                disabled={wPinBusy || wPinNew.length !== 6}
                onClick={submitWPin}
                style={{ background:'linear-gradient(135deg,#f97316,#b45309)', boxShadow:'0 0 14px #f9731630', color:'#fff' }}
              >
                {wPinBusy ? <i className="bi bi-arrow-repeat adm-spin"></i> : <><i className="bi bi-check-lg"></i> Save PIN</>}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

/* ── Recursive tree node component ── */
function TreeNode({ node, isRoot = false, depth = 0 }) {
  const [open, setOpen] = useState(depth < 2) // first 2 levels open by default
  const hasChildren     = node.children && node.children.length > 0
  const isAdmin         = ['admin', 'main_account'].includes(node.role)

  const levelColors = ['#39ff14', '#ffd700', '#5bc8f5', '#ff9f43', '#a78bfa', '#ff6b6b']
  const color       = levelColors[Math.min(depth, levelColors.length - 1)]

  return (
    <div className={`um-tree-node${isRoot ? ' um-tree-root' : ''}`} style={{ '--node-color': color }}>
      {/* Node row */}
      <div className="um-tree-row" onClick={() => hasChildren && setOpen(o => !o)}>

        {/* Expand / leaf icon */}
        <span className="um-tree-icon">
          {hasChildren
            ? <i className={`bi ${open ? 'bi-chevron-down' : 'bi-chevron-right'}`}></i>
            : <i className="bi bi-dot"></i>
          }
        </span>

        {/* User icon */}
        <span className="um-tree-avatar" style={{ borderColor: color }}>
          <i className={`bi ${isAdmin ? 'bi-shield-fill' : 'bi-person-fill'}`} style={{ color }}></i>
        </span>

        {/* Username + info */}
        <span className="um-tree-username" style={{ color: isRoot ? '#fff' : color }}>
          {node.username}
        </span>

        {isAdmin && (
          <span className="adm-badge adm-badge-red" style={{ fontSize: 9, marginLeft: 4 }}>
            {node.role}
          </span>
        )}

        <span className={`adm-badge ${node.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}
          style={{ fontSize: 9, marginLeft: 4 }}>
          {node.isActive ? 'Active' : 'Inactive'}
        </span>

        {/* Referral count badge */}
        {hasChildren && (
          <span className="um-tree-count" style={{ background: color + '20', color, borderColor: color + '50' }}>
            <i className="bi bi-people-fill"></i> {node.children.length}
            {node.totalDescendants > node.children.length && (
              <span style={{ color: '#888', fontSize: 9 }}>
                &nbsp;({node.totalDescendants} total)
              </span>
            )}
          </span>
        )}

        {!hasChildren && node.referralCount > 0 && (
          <span className="um-tree-count" style={{ background:'#88888820', color:'#888', borderColor:'#88888840' }}>
            <i className="bi bi-people"></i> 0 direct
          </span>
        )}
      </div>

      {/* Children */}
      {open && hasChildren && (
        <div className="um-tree-children">
          {node.children.map(child => (
            <TreeNode key={child._id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
