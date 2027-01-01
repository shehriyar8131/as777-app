/**
 * Feedbacks.jsx — admin view of user Reward Feedback submissions
 * List + mark handled/unhandled + delete
 */
import { useEffect, useState, useCallback } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const fmtDate = (d) =>
  new Date(d).toLocaleString('en-PK', {
    day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', hour12:true,
  })

export default function Feedbacks() {
  const { authFetch } = useOutletContext()

  const [items,    setItems]    = useState([])
  const [page,     setPage]     = useState(1)
  const [pages,    setPages]    = useState(1)
  const [total,    setTotal]    = useState(0)
  const [unhandled, setUnhandled] = useState(0)
  const [filter,   setFilter]   = useState('all')   // all | pending | handled
  const [busy,     setBusy]     = useState(true)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async (p = page, f = filter) => {
    setBusy(true)
    try {
      let qs = `page=${p}&limit=20`
      if (f === 'pending') qs += '&handled=false'
      if (f === 'handled') qs += '&handled=true'
      const res = await authFetch(`/api/admin/feedback?${qs}`)
      const d   = await res.json()
      setItems(d.items || [])
      setPages(d.pages || 1)
      setTotal(d.total || 0)
      setUnhandled(d.unhandled ?? 0)
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }, [authFetch, page, filter])

  useEffect(() => { load() }, [load]) // eslint-disable-line

  const toggleHandled = async (fb) => {
    try {
      const res = await authFetch(`/api/admin/feedback/${fb._id}/handled`, {
        method: 'PATCH',
        body: JSON.stringify({ handled: !fb.handled }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      setItems(prev => prev.map(x => x._id === fb._id ? { ...x, handled: !fb.handled } : x))
      setUnhandled(u => fb.handled ? u + 1 : Math.max(0, u - 1))
      toast.success(fb.handled ? 'Marked as pending' : 'Marked as handled ✓')
    } catch (err) { toast.error(err.message || 'Failed') }
  }

  const submitDelete = async () => {
    try {
      const res = await authFetch(`/api/admin/feedback/${deleteModal._id}`, { method: 'DELETE' })
      const d   = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Feedback deleted')
      setItems(prev => prev.filter(x => x._id !== deleteModal._id))
      setTotal(t => t - 1)
      if (!deleteModal.handled) setUnhandled(u => Math.max(0, u - 1))
      setDeleteModal(null)
    } catch (err) { toast.error(err.message || 'Delete failed') }
  }

  return (
    <div className="users-root">

      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-chat-left-text-fill" style={{ color:'#39ff14' }}></i>
          Reward Feedback
          <span className="adm-count-badge">{total}</span>
          {unhandled > 0 && (
            <span className="adm-badge adm-badge-yellow" style={{ fontSize:11 }}>
              {unhandled} new
            </span>
          )}
        </h1>
        <button className="adm-refresh-btn" onClick={() => load()} disabled={busy}>
          <i className={`bi bi-arrow-clockwise${busy?' adm-spin':''}`}></i> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="wdm-filter-row" style={{ maxWidth:420 }}>
        {[
          { k:'all',     l:'All' },
          { k:'pending', l:'New / Pending' },
          { k:'handled', l:'Handled' },
        ].map(f => (
          <button key={f.k} className={`wdm-filter-chip${filter===f.k?' active':''}`}
            onClick={() => { setFilter(f.k); setPage(1) }}>
            {f.l}
          </button>
        ))}
      </div>

      {/* List */}
      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : items.length === 0
          ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No feedback yet</span></div>
          : (
            <div className="dash-recent-box">
              {items.map(fb => (
                <div key={fb._id} className="dash-recent-row" style={{ alignItems:'flex-start' }}>
                  <span className="dash-recent-icon" style={{
                    background: (fb.handled ? '#39ff14' : '#ffd700') + '18',
                    color: fb.handled ? '#39ff14' : '#ffd700',
                  }}>
                    <i className={`bi ${fb.handled ? 'bi-check-lg' : 'bi-envelope-fill'}`}></i>
                  </span>
                  <div className="dash-recent-info">
                    <div className="dash-recent-name">
                      {fb.user?.username || 'Unknown user'}
                      <span className="adm-badge"
                        style={{
                          marginLeft:8, fontSize:10,
                          background:(fb.handled?'#39ff14':'#ffd700')+'22',
                          color: fb.handled?'#39ff14':'#ffd700',
                          border:`1px solid ${(fb.handled?'#39ff14':'#ffd700')}40`,
                        }}>
                        {fb.handled ? 'handled' : 'new'}
                      </span>
                    </div>
                    <div style={{ fontSize:12, color:'#bbb', lineHeight:1.5, marginTop:4, whiteSpace:'pre-wrap', wordBreak:'break-word' }}>
                      {fb.message}
                    </div>
                    <div className="dash-recent-time" style={{ marginTop:4 }}>
                      {fmtDate(fb.createdAt)}{fb.user?.phone ? ` · ${fb.user.phone}` : ''}
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                    <button className="adm-btn-neutral" onClick={() => toggleHandled(fb)}>
                      <i className={`bi ${fb.handled ? 'bi-arrow-counterclockwise' : 'bi-check-lg'}`}></i>
                      {fb.handled ? 'Undo' : 'Handled'}
                    </button>
                    <button className="adm-btn-reject" onClick={() => setDeleteModal(fb)}>
                      <i className="bi bi-trash-fill"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="adm-pagination">
          <button disabled={page<=1} className="adm-page-btn" onClick={() => setPage(p=>p-1)}>
            <i className="bi bi-chevron-left"></i>
          </button>
          <span className="adm-page-info">Page {page} / {pages}</span>
          <button disabled={page>=pages} className="adm-page-btn" onClick={() => setPage(p=>p+1)}>
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      )}

      {/* Delete confirm */}
      {deleteModal && (
        <div className="users-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="users-modal" style={{ maxWidth:420 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ff6b6b20', color:'#ff6b6b', borderColor:'#ff6b6b30' }}>
                  <i className="bi bi-trash-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Delete Feedback</div>
                  <div style={{ fontSize:12, color:'#888', marginTop:2 }}>This action cannot be undone</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setDeleteModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setDeleteModal(null)}>Cancel</button>
              <button className="adm-btn-reject" onClick={submitDelete}>
                <i className="bi bi-trash-fill"></i> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
