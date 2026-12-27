import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Users() {
  const { authFetch } = useAuth()
  const [users, setUsers]   = useState([])
  const [page, setPage]     = useState(1)
  const [pages, setPages]   = useState(1)
  const [total, setTotal]   = useState(0)
  const [busy, setBusy]     = useState(true)
  const [search, setSearch] = useState('')

  // Adjust modal state
  const [adjModal, setAdjModal] = useState(null) // { userId, username }
  const [adjAmt, setAdjAmt]     = useState('')
  const [adjNote, setAdjNote]   = useState('')
  const [adjBusy, setAdjBusy]   = useState(false)

  const load = async (p = page) => {
    setBusy(true)
    try {
      const res  = await authFetch(`/api/admin/users?page=${p}&limit=15`)
      const data = await res.json()
      setUsers(data.users || [])
      setPages(data.pages || 1)
      setTotal(data.total || 0)
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }

  useEffect(() => { load() }, [page]) // eslint-disable-line

  const toggleStatus = async (id, current) => {
    try {
      const res  = await authFetch(`/api/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !current }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success(current ? 'User deactivated' : 'User activated')
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !current } : u))
    } catch (err) {
      toast.error(err.message || 'Failed')
    }
  }

  const submitAdjust = async () => {
    const amt = Number(adjAmt)
    if (!Number.isFinite(amt) || amt === 0) { toast.error('Enter a non-zero amount'); return }
    setAdjBusy(true)
    try {
      const res  = await authFetch(`/api/admin/users/${adjModal.userId}/adjust`, {
        method: 'POST',
        body: JSON.stringify({ amount: amt, note: adjNote }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success(`Balance adjusted: ${amt > 0 ? '+' : ''}${amt}`)
      setAdjModal(null)
      setAdjAmt('')
      setAdjNote('')
      load(page)
    } catch (err) {
      toast.error(err.message || 'Failed')
    } finally {
      setAdjBusy(false)
    }
  }

  const filtered = search
    ? users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()) || (u.phone || '').includes(search))
    : users

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">Users <span className="adm-count-badge">{total}</span></h1>
        <button className="adm-refresh-btn" onClick={() => load(page)} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
        </button>
      </div>

      <input
        className="adm-search-input"
        placeholder="Search username / phone…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Username</th><th>Phone</th><th>Balance</th><th>VIP</th><th>Role</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id}>
                      <td>{u.username}</td>
                      <td style={{ color: '#888', fontSize: 12 }}>{u.phone || '—'}</td>
                      <td className="adm-amount-cell">₨ {(u.balance || 0).toLocaleString()}</td>
                      <td><span className="adm-badge adm-badge-purple">VIP {u.vipLevel}</span></td>
                      <td>{u.role === 'admin' ? <span className="adm-badge adm-badge-red">Admin</span> : <span className="adm-badge adm-badge-blue">User</span>}</td>
                      <td>
                        <span className={`adm-badge ${u.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}>
                          {u.isActive ? 'Active' : 'Banned'}
                        </span>
                      </td>
                      <td>
                        <div className="adm-actions-cell">
                          <button
                            className={u.isActive ? 'adm-btn-reject' : 'adm-btn-approve'}
                            onClick={() => toggleStatus(u._id, u.isActive)}
                            style={{ fontSize: 11, padding: '4px 8px' }}
                          >
                            {u.isActive ? 'Ban' : 'Unban'}
                          </button>
                          <button
                            className="adm-btn-neutral"
                            onClick={() => { setAdjModal({ userId: u._id, username: u.username }); setAdjAmt(''); setAdjNote('') }}
                            style={{ fontSize: 11, padding: '4px 8px' }}
                          >
                            Adjust
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="adm-pagination">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="adm-page-btn">
                <i className="bi bi-chevron-left"></i>
              </button>
              <span className="adm-page-info">Page {page} / {pages}</span>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="adm-page-btn">
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
          </>
        )
      }

      {/* Adjust Balance Modal */}
      {adjModal && (
        <div className="adm-modal-overlay" onClick={() => setAdjModal(null)}>
          <div className="adm-modal" onClick={e => e.stopPropagation()}>
            <div className="adm-modal-header">
              <span>Adjust Balance — {adjModal.username}</span>
              <button onClick={() => setAdjModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="adm-modal-body">
              <label className="adm-modal-label">Amount (use − for debit)</label>
              <input
                className="adm-input"
                type="number"
                placeholder="e.g. 500 or -200"
                value={adjAmt}
                onChange={e => setAdjAmt(e.target.value)}
              />
              <label className="adm-modal-label" style={{ marginTop: 12 }}>Note (optional)</label>
              <input
                className="adm-input"
                type="text"
                placeholder="Reason…"
                value={adjNote}
                onChange={e => setAdjNote(e.target.value)}
              />
            </div>
            <div className="adm-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setAdjModal(null)}>Cancel</button>
              <button className="adm-btn-approve" disabled={adjBusy} onClick={submitAdjust}>
                {adjBusy ? <i className="bi bi-arrow-repeat adm-spin"></i> : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
