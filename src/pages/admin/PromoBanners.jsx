import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const EMPTY = { title:'', imageUrl:'', link:'', order:'0', isActive:true }

export default function PromoBanners() {
  const { authFetch } = useOutletContext()

  const [banners, setBanners] = useState([])
  const [busy,    setBusy]    = useState(true)

  /* add / edit modal */
  const [modal,    setModal]   = useState(false)
  const [editing,  setEditing] = useState(null)   // null = new
  const [form,     setForm]    = useState(EMPTY)
  const [saving,   setSaving]  = useState(false)

  /* delete confirm */
  const [delModal, setDelModal] = useState(null)
  const [delBusy,  setDelBusy]  = useState(false)

  /* ── load ── */
  const load = async () => {
    setBusy(true)
    try {
      const res = await authFetch('/api/admin/banners')
      const d   = await res.json()
      setBanners(d.banners || [])
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }
  useEffect(() => { load() }, []) // eslint-disable-line

  /* ── open modal ── */
  const openNew  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (b) => {
    setEditing(b)
    setForm({ title: b.title||'', imageUrl: b.imageUrl||'', link: b.link||'', order: String(b.order??0), isActive: b.isActive })
    setModal(true)
  }

  /* ── save ── */
  const save = async (e) => {
    e.preventDefault()
    if (!form.imageUrl.trim()) { toast.error('Image URL is required'); return }
    setSaving(true)
    try {
      const body = {
        title:    form.title.trim(),
        imageUrl: form.imageUrl.trim(),
        link:     form.link.trim(),
        order:    Number(form.order) || 0,
        isActive: form.isActive,
      }
      let res
      if (editing) {
        res = await authFetch(`/api/admin/banners/${editing._id}`, { method:'PATCH', body: JSON.stringify(body) })
      } else {
        res = await authFetch('/api/admin/banners', { method:'POST', body: JSON.stringify(body) })
      }
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(editing ? 'Banner updated ✓' : 'Banner added ✓')
      setModal(false)
      load()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setSaving(false) }
  }

  /* ── delete ── */
  const confirmDelete = async () => {
    setDelBusy(true)
    try {
      const res = await authFetch(`/api/admin/banners/${delModal._id}`, { method:'DELETE' })
      const d   = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Banner deleted')
      setDelModal(null)
      setBanners(prev => prev.filter(b => b._id !== delModal._id))
    } catch (err) { toast.error(err.message) }
    finally { setDelBusy(false) }
  }

  /* ── quick toggle active ── */
  const toggleActive = async (b) => {
    try {
      const res = await authFetch(`/api/admin/banners/${b._id}`, {
        method: 'PATCH', body: JSON.stringify({ isActive: !b.isActive }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      setBanners(prev => prev.map(x => x._id === b._id ? { ...x, isActive: !b.isActive } : x))
    } catch (err) { toast.error(err.message) }
  }

  /* ══════════════════ RENDER ══════════════════ */
  return (
    <div className="users-root">

      {/* Header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-images" style={{ color:'#39ff14' }}></i>
          Promo Banners
          <span className="adm-count-badge">{banners.length}</span>
        </h1>
        <div style={{ display:'flex', gap:10 }}>
          <button className="adm-refresh-btn" onClick={load} disabled={busy}>
            <i className={`bi bi-arrow-clockwise${busy?' adm-spin':''}`}></i> Refresh
          </button>
          <button className="users-new-btn" onClick={openNew}>
            <i className="bi bi-plus-lg"></i> Add Banner
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ background:'#111', border:'1px solid #39ff1420', borderRadius:10, padding:'10px 16px', marginBottom:16, fontSize:12, color:'#888' }}>
        <i className="bi bi-info-circle" style={{ color:'#39ff14', marginRight:6 }}></i>
        Enter a public image URL (e.g. from Imgur, Cloudinary, or your CDN). Banners show on the home page slider. Click on a banner opens the Link in a new tab.
      </div>

      {/* Grid */}
      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : banners.length === 0
          ? <div className="adm-empty"><i className="bi bi-images"></i><span>No banners yet — add one above</span></div>
          : (
            <div className="pb-grid">
              {banners.map((b) => (
                <div key={b._id} className={`pb-card${b.isActive ? '' : ' pb-inactive'}`}>

                  {/* Preview image */}
                  <div className="pb-img-wrap">
                    <img src={b.imageUrl} alt={b.title || 'banner'} className="pb-img"
                      onError={e => { e.target.src = 'https://placehold.co/600x200/111/39ff14?text=Image+Error' }} />
                    <span className={`pb-status-dot ${b.isActive ? 'pb-dot-on' : 'pb-dot-off'}`}></span>
                  </div>

                  {/* Info */}
                  <div className="pb-info">
                    <div className="pb-title">{b.title || <span style={{color:'#555'}}>No title</span>}</div>
                    {b.link
                      ? <a href={b.link} target="_blank" rel="noreferrer" className="pb-link">
                          <i className="bi bi-link-45deg"></i> {b.link.length > 40 ? b.link.slice(0,40)+'…' : b.link}
                        </a>
                      : <span style={{color:'#444', fontSize:11}}>No link</span>
                    }
                    <div style={{ fontSize:11, color:'#555', marginTop:4 }}>Order: {b.order}</div>
                  </div>

                  {/* Actions */}
                  <div className="pb-actions">
                    <button className="um-btn um-btn-e" title="Edit" onClick={() => openEdit(b)}>
                      <i className="bi bi-pencil-fill"></i>
                    </button>
                    <button
                      className={`um-btn ${b.isActive ? 'um-btn-a' : 'um-btn-d'}`}
                      title={b.isActive ? 'Active — click to hide' : 'Hidden — click to show'}
                      onClick={() => toggleActive(b)}
                    >
                      {b.isActive ? 'ON' : 'OFF'}
                    </button>
                    <button className="um-btn um-btn-del" title="Delete" onClick={() => setDelModal(b)}>
                      <i className="bi bi-trash-fill"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
      }

      {/* ══════════ ADD / EDIT MODAL ══════════ */}
      {modal && (
        <div className="users-modal-overlay" onClick={() => setModal(false)}>
          <div className="users-modal" style={{ maxWidth:520 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#39ff1420', color:'#39ff14', borderColor:'#39ff1430' }}>
                  <i className="bi bi-images"></i>
                </div>
                <div>
                  <div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>
                    {editing ? 'Edit Banner' : 'Add New Banner'}
                  </div>
                  <div style={{ fontSize:12, color:'#555', marginTop:2 }}>
                    Use a public image URL
                  </div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setModal(false)}><i className="bi bi-x-lg"></i></button>
            </div>

            <form onSubmit={save} autoComplete="off" noValidate>
              <div className="users-modal-body">

                {/* Image URL */}
                <div className="users-field-label">
                  Image URL <span style={{ color:'#ff6b6b', textTransform:'none' }}>*</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-image adm-field-icon" style={{ color:'#39ff14' }}></i>
                  <input className="adm-input" type="url" placeholder="https://example.com/banner.jpg"
                    value={form.imageUrl} onChange={e=>setForm(f=>({...f,imageUrl:e.target.value}))} />
                </div>

                {/* Live preview */}
                {form.imageUrl && (
                  <div style={{ marginTop:8, borderRadius:8, overflow:'hidden', border:'1px solid #39ff1430' }}>
                    <img src={form.imageUrl} alt="preview" style={{ width:'100%', maxHeight:160, objectFit:'cover', display:'block' }}
                      onError={e => { e.target.style.display='none' }} />
                  </div>
                )}

                {/* Title */}
                <div className="users-field-label" style={{ marginTop:16 }}>
                  Title <span style={{ color:'#555', textTransform:'none' }}>(optional)</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-type adm-field-icon"></i>
                  <input className="adm-input" type="text" placeholder="e.g. Welcome Bonus"
                    value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
                </div>

                {/* Link */}
                <div className="users-field-label">
                  Click Link <span style={{ color:'#555', textTransform:'none' }}>(opens when user clicks banner)</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-link-45deg adm-field-icon" style={{ color:'#5bc8f5' }}></i>
                  <input className="adm-input" type="url" placeholder="https://example.com/promo"
                    value={form.link} onChange={e=>setForm(f=>({...f,link:e.target.value}))} />
                </div>

                {/* Order + Active */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:4 }}>
                  <div>
                    <div className="users-field-label">Order</div>
                    <div className="adm-field">
                      <i className="bi bi-sort-numeric-down adm-field-icon"></i>
                      <input className="adm-input" type="number" min="0" placeholder="0"
                        value={form.order} onChange={e=>setForm(f=>({...f,order:e.target.value}))} />
                    </div>
                  </div>
                  <div>
                    <div className="users-field-label">Status</div>
                    <div className="users-status-toggle" style={{ marginTop:0 }}>
                      <button type="button"
                        className={`users-status-btn${form.isActive?' status-active':''}`}
                        onClick={()=>setForm(f=>({...f,isActive:true}))}>
                        <i className="bi bi-eye-fill" style={{ fontSize:11 }}></i> Show
                      </button>
                      <button type="button"
                        className={`users-status-btn${!form.isActive?' status-inactive':''}`}
                        onClick={()=>setForm(f=>({...f,isActive:false}))}>
                        <i className="bi bi-eye-slash-fill" style={{ fontSize:11 }}></i> Hide
                      </button>
                    </div>
                  </div>
                </div>

              </div>
              <div className="users-modal-footer">
                <button type="button" className="adm-btn-neutral" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="users-create-btn" disabled={saving}>
                  {saving
                    ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                    : <><i className="bi bi-check-lg"></i> {editing ? 'Update' : 'Add Banner'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ DELETE CONFIRM ══════════ */}
      {delModal && (
        <div className="users-modal-overlay" onClick={() => setDelModal(null)}>
          <div className="users-modal" style={{ maxWidth:380 }} onClick={e => e.stopPropagation()}>
            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon" style={{ background:'#ff6b6b20', color:'#ff6b6b', borderColor:'#ff6b6b30' }}>
                  <i className="bi bi-trash-fill"></i>
                </div>
                <div><div style={{ fontWeight:800, fontSize:16, color:'#fff' }}>Delete Banner?</div></div>
              </div>
              <button className="users-modal-close" onClick={() => setDelModal(null)}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="users-modal-body">
              <img src={delModal.imageUrl} alt="" style={{ width:'100%', borderRadius:8, maxHeight:120, objectFit:'cover' }}
                onError={e=>{e.target.style.display='none'}} />
              <p style={{ color:'#aaa', fontSize:13, marginTop:12, textAlign:'center' }}>
                "{delModal.title || delModal.imageUrl.slice(0,40)}" will be permanently deleted.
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
