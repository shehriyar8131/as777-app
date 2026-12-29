import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const EMPTY = {
  title: '', description: '', amount: '',
  requiredDeposit: '', expiresAt: '', isActive: true,
}

const fmt = (d) => new Date(d).toLocaleString('en-PK', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hour12: true,
})

export default function AdminBonuses() {
  const { authFetch } = useOutletContext()

  const [bonuses,  setBonuses]  = useState([])
  const [busy,     setBusy]     = useState(true)
  const [modal,    setModal]    = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(EMPTY)
  const [saving,   setSaving]   = useState(false)
  const [delModal, setDelModal] = useState(null)
  const [delBusy,  setDelBusy]  = useState(false)

  const load = async () => {
    setBusy(true)
    try {
      const res = await authFetch('/api/admin/bonuses')
      const d   = await res.json()
      setBonuses(d.bonuses || [])
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }
  useEffect(() => { load() }, []) // eslint-disable-line

  const openNew = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (b) => {
    setEditing(b)
    setForm({
      title:           b.title || '',
      description:     b.description || '',
      amount:          String(b.amount || ''),
      requiredDeposit: String(b.requiredDeposit || ''),
      expiresAt:       b.expiresAt ? new Date(b.expiresAt).toISOString().slice(0,16) : '',
      isActive:        b.isActive,
    })
    setModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.title.trim())     { toast.error('Title required'); return }
    if (!form.amount || Number(form.amount) < 1) { toast.error('Amount must be at least 1'); return }
    setSaving(true)
    try {
      const body = {
        title:           form.title.trim(),
        description:     form.description.trim(),
        amount:          Number(form.amount),
        requiredDeposit: Number(form.requiredDeposit) || 0,
        expiresAt:       form.expiresAt || null,
        isActive:        form.isActive,
        targetType:      'all',
      }
      const url    = editing ? `/api/admin/bonuses/${editing._id}` : '/api/admin/bonuses'
      const method = editing ? 'PATCH' : 'POST'
      const res    = await authFetch(url, { method, body: JSON.stringify(body) })
      const d      = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(editing ? 'Bonus updated ✓' : 'Bonus created ✓')
      setModal(false)
      load()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setSaving(false) }
  }

  const confirmDelete = async () => {
    setDelBusy(true)
    try {
      const res = await authFetch(`/api/admin/bonuses/${delModal._id}`, { method: 'DELETE' })
      const d   = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Bonus deleted')
      setDelModal(null)
      setBonuses(prev => prev.filter(b => b._id !== delModal._id))
    } catch (err) { toast.error(err.message) }
    finally { setDelBusy(false) }
  }

  const toggleActive = async (b) => {
    try {
      const res = await authFetch(`/api/admin/bonuses/${b._id}`, {
        method: 'PATCH', body: JSON.stringify({ isActive: !b.isActive }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      setBonuses(prev => prev.map(x => x._id === b._id ? { ...x, isActive: !b.isActive } : x))
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="users-root">
      {/* Header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-gift-fill" style={{ color:'#39ff14' }}></i>
          Bonuses
          <span className="adm-count-badge">{bonuses.length}</span>
        </h1>
        <div style={{ display:'flex', gap:10 }}>
          <button className="adm-refresh-btn" onClick={load} disabled={busy}>
            <i className={`bi bi-arrow-clockwise${busy?' adm-spin':''}`}></i> Refresh
          </button>
          <button className="users-new-btn" onClick={openNew}>
            <i className="bi bi-plus-lg"></i> New Bonus
          </button>
        </div>
      </div>

      {/* List */}
      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : bonuses.length === 0
          ? <div className="adm-empty"><i className="bi bi-gift"></i><span>No bonuses yet</span></div>
          : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Min Deposit</th>
                    <th>Expires</th>
                    <th>Claims</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bonuses.map(b => (
                    <tr key={b._id}>
                      <td>
                        <div style={{ fontWeight:700, color:'#fff' }}>{b.title}</div>
                        {b.description && <div style={{ fontSize:11, color:'#666', marginTop:2 }}>{b.description}</div>}
                      </td>
                      <td style={{ color:'#39ff14', fontWeight:800 }}>PKR {b.amount.toLocaleString()}</td>
                      <td style={{ color:'#ffd700' }}>
                        {b.requiredDeposit > 0 ? `PKR ${b.requiredDeposit.toLocaleString()}` : <span style={{color:'#444'}}>None</span>}
                      </td>
                      <td style={{ fontSize:11, color:'#666' }}>
                        {b.expiresAt ? fmt(b.expiresAt) : <span style={{color:'#444'}}>Never</span>}
                      </td>
                      <td style={{ color:'#5bc8f5' }}>
                        {b._claimClaimed ?? 0} / {b._claimTotal ?? 0}
                      </td>
                      <td>
                        <span className={`adm-badge ${b.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}>
                          {b.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="um-btn um-btn-e" onClick={() => openEdit(b)} title="Edit">
                            <i className="bi bi-pencil-fill"></i>
                          </button>
                          <button className={`um-btn ${b.isActive ? 'um-btn-a' : 'um-btn-d'}`}
                            onClick={() => toggleActive(b)} title="Toggle">
                            {b.isActive ? 'ON' : 'OFF'}
                          </button>
                          <button className="um-btn um-btn-del" onClick={() => setDelModal(b)} title="Delete">
                            <i className="bi bi-trash-fill"></i>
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

      {/* ══ ADD / EDIT MODAL ══ */}
      {modal && (
        <div className="users-modal-overlay" onClick={() => setModal(false)}>
          <div className="users-modal" style={{ maxWidth:500 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#39ff1420', color:'#39ff14', borderColor:'#39ff1430' }}>
                  <i className="bi bi-gift-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>
                    {editing ? 'Edit Bonus' : 'New Bonus'}
                  </div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>
                    Available to all users in Unclaimed tab
                  </div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setModal(false)}><i className="bi bi-x-lg"></i></button>
            </div>

            <form onSubmit={save} noValidate autoComplete="off">
              <div className="users-modal-body">

                {/* Title */}
                <div className="users-field-label">
                  Bonus Title <span style={{ color:'#ff6b6b', textTransform:'none' }}>*</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-gift-fill adm-field-icon" style={{ color:'#39ff14' }}></i>
                  <input className="adm-input" type="text" placeholder="e.g. Welcome Bonus"
                    value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
                </div>

                {/* Description */}
                <div className="users-field-label">
                  Description <span style={{ color:'#555', textTransform:'none' }}>(optional)</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-chat-left-text adm-field-icon"></i>
                  <input className="adm-input" type="text" placeholder="Short description..."
                    value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
                </div>

                {/* Amount + Min Deposit side by side */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div>
                    <div className="users-field-label">
                      Bonus Amount (PKR) <span style={{ color:'#ff6b6b', textTransform:'none' }}>*</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#39ff14' }}></i>
                      <input className="adm-input" type="number" min="1" placeholder="e.g. 500"
                        value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} />
                    </div>
                  </div>
                  <div>
                    <div className="users-field-label">
                      Min Deposit (PKR) <span style={{ color:'#555', textTransform:'none' }}>(optional)</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#ffd700' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="0 = no limit"
                        value={form.requiredDeposit} onChange={e=>setForm(f=>({...f,requiredDeposit:e.target.value}))} />
                    </div>
                  </div>
                </div>

                {/* Expiry */}
                <div className="users-field-label">
                  Expiry Date &amp; Time <span style={{ color:'#555', textTransform:'none' }}>(optional — blank = never expires)</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-calendar-event adm-field-icon" style={{ color:'#a78bfa' }}></i>
                  <input className="adm-input" type="datetime-local"
                    value={form.expiresAt} onChange={e=>setForm(f=>({...f,expiresAt:e.target.value}))}
                    style={{ colorScheme:'dark' }} />
                </div>

                {/* Status */}
                <div className="users-field-label" style={{ marginTop:4 }}>Status</div>
                <div className="users-status-toggle">
                  <button type="button"
                    className={`users-status-btn${form.isActive?' status-active':''}`}
                    onClick={()=>setForm(f=>({...f,isActive:true}))}>
                    <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> Active
                  </button>
                  <button type="button"
                    className={`users-status-btn${!form.isActive?' status-inactive':''}`}
                    onClick={()=>setForm(f=>({...f,isActive:false}))}>
                    <i className="bi bi-circle" style={{ fontSize:9 }}></i> Inactive
                  </button>
                </div>

              </div>
              <div className="users-modal-footer">
                <button type="button" className="adm-btn-neutral" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="users-create-btn" disabled={saving}>
                  {saving
                    ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                    : <><i className="bi bi-check-lg"></i> {editing ? 'Update' : 'Create Bonus'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM ══ */}
      {delModal && (
        <div className="users-modal-overlay" onClick={() => setDelModal(null)}>
          <div className="users-modal" style={{ maxWidth:380 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ff6b6b20', color:'#ff6b6b', borderColor:'#ff6b6b30' }}>
                  <i className="bi bi-trash-fill"></i>
                </div>
                <div><div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Delete Bonus?</div></div>
              </div>
              <button className="users-modal-close" onClick={() => setDelModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <p style={{ color:'#aaa', fontSize:14, textAlign:'center' }}>
                "<strong style={{color:'#fff'}}>{delModal.title}</strong>" will be deleted permanently.
                All claim records will also be removed.
              </p>
            </div>
            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setDelModal(null)}>Cancel</button>
              <button className="users-create-btn" disabled={delBusy} onClick={confirmDelete}
                style={{ background:'linear-gradient(135deg,#ff6b6b,#9a1a1a)', color:'#fff' }}>
                {delBusy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Deleting…</> : <><i className="bi bi-trash-fill"></i> Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
