import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const METHOD_LABEL = { jazzcash: 'JazzCash', easypaisa: 'Easypaisa', bank: 'Bank Transfer', upi: 'UPI', usdt: 'USDT', admin: 'Admin' }
const METHOD_COLOR = { jazzcash: '#f97316', easypaisa: '#22c55e', bank: '#3b82f6', upi: '#a78bfa', usdt: '#ffd700' }

export default function Withdrawals() {
  const { authFetch }     = useOutletContext()
  const [items, setItems] = useState([])
  const [busy,  setBusy]  = useState(true)
  const [acting, setActing] = useState(null)   // tx id being actioned

  // reject note modal
  const [rejectModal, setRejectModal] = useState(null)  // tx object
  const [rejectNote,  setRejectNote]  = useState('')
  const [rejectBusy,  setRejectBusy]  = useState(false)

  const load = async () => {
    setBusy(true)
    try {
      const res  = await authFetch('/api/admin/pending?type=withdraw')
      const data = await res.json()
      setItems(data.items || [])
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  const approve = async (id) => {
    setActing(id)
    try {
      const res  = await authFetch(`/api/admin/withdraw/${id}/approve`, { method: 'PATCH' })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success('Withdrawal approved ✓')
      setItems(prev => prev.filter(t => t._id !== id))
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setActing(null) }
  }

  const openReject = (tx) => { setRejectModal(tx); setRejectNote('') }

  const submitReject = async () => {
    setRejectBusy(true)
    try {
      const res  = await authFetch(`/api/admin/withdraw/${rejectModal._id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ note: rejectNote }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success('Withdrawal rejected — amount refunded')
      setItems(prev => prev.filter(t => t._id !== rejectModal._id))
      setRejectModal(null)
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setRejectBusy(false) }
  }

  return (
    <div>
      {/* ── Header ── */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          Pending Withdrawals
          <span className="adm-count-badge">{items.length}</span>
        </h1>
        <button className="adm-refresh-btn" onClick={load} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
        </button>
      </div>

      {busy ? (
        <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
      ) : items.length === 0 ? (
        <div className="adm-empty"><i className="bi bi-inbox"></i><span>No pending withdrawals</span></div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14, padding:'0 4px' }}>
          {items.map(t => {
            const accts = t.user?.withdrawAccounts || []
            const matched = accts.find(a => a.method === t.method) || accts[0] || null
            const color  = METHOD_COLOR[t.method] || '#888'
            return (
              <div key={t._id} className="wd-tx-card">

                {/* ── Top row: user + amount ── */}
                <div className="wd-tx-top">
                  <div className="wd-tx-user">
                    <i className="bi bi-person-circle" style={{ color:'#555', fontSize:18 }}></i>
                    <div>
                      <div style={{ fontWeight:700, color:'#fff', fontSize:14 }}>{t.user?.username || '—'}</div>
                      {t.user?.phone && <div style={{ fontSize:11, color:'#555' }}>{t.user.phone}</div>}
                    </div>
                  </div>
                  <div className="wd-tx-amount">Rs {t.amount.toLocaleString()}</div>
                </div>

                {/* ── Method + receiving account ── */}
                <div className="wd-tx-account">
                  <span className="adm-badge" style={{ background: color+'22', color, borderColor: color+'44', fontSize:11 }}>
                    {METHOD_LABEL[t.method] || t.method}
                  </span>
                  {matched ? (
                    <div className="wd-tx-acct-info">
                      {matched.bankName && (
                        <span style={{ color:'#ffd700', fontWeight:700, fontSize:12 }}>{matched.bankName} &nbsp;</span>
                      )}
                      <span style={{ color:'#fff', fontWeight:700, fontSize:13 }}>{matched.number}</span>
                      {matched.name && <span style={{ color:'#888', fontSize:12 }}> ({matched.name})</span>}
                    </div>
                  ) : (
                    <span style={{ color:'#555', fontSize:12 }}>No receiving account on file</span>
                  )}
                </div>

                {/* ── Date ── */}
                <div style={{ fontSize:11, color:'#444', padding:'4px 14px' }}>
                  {new Date(t.createdAt).toLocaleString('en-PK',{
                    day:'2-digit', month:'short', year:'numeric',
                    hour:'2-digit', minute:'2-digit', hour12:true,
                  })}
                </div>

                {/* ── Actions ── */}
                <div className="wd-tx-actions">
                  <button
                    className="adm-btn-approve"
                    disabled={acting === t._id}
                    onClick={() => approve(t._id)}
                    style={{ flex:1 }}
                  >
                    {acting === t._id
                      ? <i className="bi bi-arrow-repeat adm-spin"></i>
                      : <><i className="bi bi-check-lg"></i> Approve</>}
                  </button>
                  <button
                    className="adm-btn-reject"
                    disabled={acting === t._id}
                    onClick={() => openReject(t)}
                    style={{ flex:1 }}
                  >
                    <i className="bi bi-x-lg"></i> Reject
                  </button>
                </div>

              </div>
            )
          })}
        </div>
      )}

      {/* ── Reject note modal ── */}
      {rejectModal && (
        <div className="users-modal-overlay" onClick={() => !rejectBusy && setRejectModal(null)}>
          <div className="users-modal" style={{ maxWidth:420 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ff6b6b20', color:'#ff6b6b', borderColor:'#ff6b6b30' }}>
                  <i className="bi bi-x-lg"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:15, color:'#fff' }}>Reject Withdrawal</div>
                  <div style={{ fontSize:12, color:'#555' }}>
                    {rejectModal.user?.username} — Rs {rejectModal.amount?.toLocaleString()}
                  </div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setRejectModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <div className="users-field-label">Reason <span style={{ color:'#555', textTransform:'none' }}>(optional)</span></div>
              <div className="adm-field">
                <i className="bi bi-chat-left-text adm-field-icon"></i>
                <input className="adm-input" type="text" placeholder="e.g. Invalid account details"
                  value={rejectNote} onChange={e => setRejectNote(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitReject()} autoFocus />
              </div>
              <div style={{ marginTop:12, fontSize:12, color:'#888' }}>
                <i className="bi bi-info-circle" style={{ marginRight:6, color:'#ffd700' }}></i>
                Amount will be refunded to user's balance automatically.
              </div>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setRejectModal(null)} disabled={rejectBusy}>Cancel</button>
              <button className="users-create-btn" disabled={rejectBusy} onClick={submitReject}
                style={{ background:'linear-gradient(135deg,#ff6b6b,#9a1a1a)', boxShadow:'0 0 14px #ff6b6b30', color:'#fff' }}>
                {rejectBusy
                  ? <><i className="bi bi-arrow-repeat adm-spin"></i> Rejecting…</>
                  : <><i className="bi bi-x-lg"></i> Reject &amp; Refund</>}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
