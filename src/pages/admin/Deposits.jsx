import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Deposits() {
  const { authFetch } = useOutletContext()
  const [items, setItems]   = useState([])
  const [busy, setBusy]     = useState(true)
  const [acting, setActing] = useState(null)

  const load = async () => {
    setBusy(true)
    try {
      const res  = await authFetch('/api/admin/pending?type=deposit')
      const data = await res.json()
      setItems(data.items || [])
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }

  useEffect(() => { load() }, []) // eslint-disable-line

  const act = async (id, action) => {
    setActing(id)
    try {
      const res  = await authFetch(`/api/admin/deposit/${id}/${action}`, { method: 'PATCH' })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success(action === 'approve' ? 'Deposit approved ✓' : 'Deposit rejected')
      setItems(prev => prev.filter(t => t._id !== id))
    } catch (err) {
      toast.error(err.message || 'Action failed')
    } finally { setActing(null) }
  }

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          Pending Deposits
          <span className="adm-count-badge">{items.length}</span>
        </h1>
        <button className="adm-refresh-btn" onClick={load} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
        </button>
      </div>

      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : items.length === 0
          ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No pending deposits</span></div>
          : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>User</th><th>Amount</th><th>Method</th>
                    <th>UTR / Ref</th><th>Time</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(t => (
                    <tr key={t._id}>
                      <td>
                        {t.user?.username || '—'}
                        <br /><small style={{ color: '#666' }}>{t.user?.phone || ''}</small>
                      </td>
                      <td className="adm-amount-cell">₨ {t.amount.toLocaleString()}</td>
                      <td><span className="adm-badge adm-badge-blue">{t.method}</span></td>
                      <td style={{ fontSize: 12, color: '#aaa' }}>{t.reference || '—'}</td>
                      <td style={{ fontSize: 11, color: '#666' }}>{new Date(t.createdAt).toLocaleString()}</td>
                      <td>
                        <div className="adm-actions-cell">
                          <button className="adm-btn-approve" disabled={acting === t._id}
                            onClick={() => act(t._id, 'approve')}>
                            {acting === t._id
                              ? <i className="bi bi-arrow-repeat adm-spin"></i>
                              : <><i className="bi bi-check-lg"></i> Approve</>}
                          </button>
                          <button className="adm-btn-reject" disabled={acting === t._id}
                            onClick={() => act(t._id, 'reject')}>
                            <i className="bi bi-x-lg"></i> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      }
    </div>
  )
}
