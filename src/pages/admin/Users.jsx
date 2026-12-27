import { Fragment, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

/* ── date formatter ── */
const fmt = (d) =>
  new Date(d).toLocaleString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })

/* ── role config ── */
const ROLE_CFG = {
  main_account: { label: 'Main Account', badgeCls: 'adm-badge-green',  icon: 'bi-star-fill',         dot: '#39ff14' },
  admin:        { label: 'Admin',        badgeCls: 'adm-badge-red',    icon: 'bi-shield-fill-check', dot: '#ff6b6b' },
  company:      { label: 'Company',      badgeCls: 'adm-badge-yellow', icon: 'bi-building',         dot: '#ffd700', name: '#ffd700' },
  agent:        { label: 'Agent',       badgeCls: 'adm-badge-purple', icon: 'bi-person-badge-fill', dot: '#a78bfa', name: '#a78bfa' },
  user:         { label: 'User',         badgeCls: 'adm-badge-blue',   icon: 'bi-person-fill',       dot: '#5bc8f5' },
}
const cfg = (role) => ROLE_CFG[role] || ROLE_CFG.user

/* ── Share pill ── */
function SharePill({ role, share }) {
  if (role === 'main_account') {
    return (
      <span className="share-pill share-main">
        <i className="bi bi-graph-up-arrow"></i> 100%
      </span>
    )
  }
  if (role === 'company') {
    return (
      <span className="share-pill share-company">
        <i className="bi bi-pie-chart-fill"></i> {share ?? 0}%
      </span>
    )
  }
  if (role === 'agent') {
    return (
      <span className="share-pill share-agent">
        <i className="bi bi-pie-chart-fill"></i> {share ?? 0}%
      </span>
    )
  }
  return <span style={{ color: '#333' }}>—</span>
}

/* ════════════════════════════════════════ */
export default function Users() {
  const { authFetch, user } = useOutletContext()
  const viewerRole       = user?.role || 'user'
  const isScoped         = ['company', 'agent'].includes(viewerRole)
  const canMakeAgent     = ['company', 'admin', 'main_account'].includes(viewerRole)
  const canMakeCompany   = ['admin', 'main_account'].includes(viewerRole)
  const canMakeAdmin     = ['admin', 'main_account'].includes(viewerRole)

  const [users, setUsers]   = useState([])
  const [page, setPage]     = useState(1)
  const [pages, setPages]   = useState(1)
  const [total, setTotal]   = useState(0)
  const [busy, setBusy]     = useState(true)
  const [search, setSearch] = useState('')

  /* drill-in: company/agent account whose downline is being viewed */
  const [drill, setDrill]    = useState(null)

  /* responsive: expanded detail row id */
  const [expandedId, setExpandedId] = useState(null)

  /* new modal */
  const [newModal, setNewModal]   = useState(false)
  const [newForm, setNewForm]     = useState({
    username: '', password: '', phone: '', accountType: 'user', sharePercent: '',
  })
  const [showNewPw, setShowNewPw] = useState(false)
  const [newBusy, setNewBusy]     = useState(false)

  /* edit modal */
  const [editModal, setEditModal]   = useState(null)
  const [editPw, setEditPw]         = useState('')
  const [showEditPw, setShowEditPw] = useState(false)
  const [editActive, setEditActive] = useState(true)
  const [editBusy, setEditBusy]     = useState(false)

  /* ── load ── */
  const load = async (p = page) => {
    setBusy(true)
    try {
      const companyQ = drill ? `&company=${drill._id}` : ''
      const res  = await authFetch(`/api/admin/users?page=${p}&limit=20${companyQ}`)
      const data = await res.json()
      setUsers(data.users || [])
      setPages(data.pages || 1)
      setTotal(data.total || 0)
    } catch { toast.error('Load failed') }
    finally { setBusy(false) }
  }
  useEffect(() => { load() }, [page, drill]) // eslint-disable-line

  /* ── drill-in / back ── */
  const openDownline = (u) => {
    setDrill(u)
    setPage(1)
  }
  const backToMain = () => {
    setDrill(null)
    setPage(1)
  }

  /* ── create ── */
  const submitNew = async (e) => {
    e.preventDefault()
    if (!newForm.username || !newForm.password) { toast.error('Username & password required'); return }
    if (newForm.password.length < 6)             { toast.error('Password min 6 chars'); return }
    if (!newForm.phone || !/^[0-9]{10,15}$/.test(newForm.phone.trim())) {
      toast.error('WhatsApp number is required (10-15 digits)'); return
    }
    if (['company', 'agent'].includes(newForm.accountType)) {
      const s = Number(newForm.sharePercent)
      if (!newForm.sharePercent || isNaN(s) || s < 0 || s > 100) {
        toast.error('Enter share % between 0 and 100'); return
      }
    }
    setNewBusy(true)
    try {
      const res  = await authFetch('/api/admin/users/create', {
        method: 'POST',
        body: JSON.stringify({
          username:     newForm.username.trim(),
          password:     newForm.password,
          phone:        newForm.phone.trim(),
          accountType:  newForm.accountType,
          sharePercent: ['company', 'agent'].includes(newForm.accountType)
            ? Number(newForm.sharePercent)
            : 0,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success(`Account created: ${data.user.username}`)
      setNewModal(false)
      setNewForm({ username: '', password: '', phone: '', accountType: 'user', sharePercent: '' })
      setPage(1); load(1)
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setNewBusy(false) }
  }

  /* ── edit ── */
  const openEdit = (u) => {
    setEditModal(u)
    setEditPw('')
    setEditActive(u.isActive)
    setShowEditPw(false)
  }

  const submitEdit = async () => {
    setEditBusy(true)
    try {
      if (editPw) {
        if (editPw.length < 6) { toast.error('Password min 6 chars'); setEditBusy(false); return }
        const r = await authFetch(`/api/admin/users/${editModal._id}/password`, {
          method: 'PATCH',
          body: JSON.stringify({ newPassword: editPw }),
        })
        const d = await r.json()
        if (!d.success) throw new Error(d.message)
      }
      if (editActive !== editModal.isActive) {
        const r = await authFetch(`/api/admin/users/${editModal._id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ isActive: editActive }),
        })
        const d = await r.json()
        if (!d.success) throw new Error(d.message)
      }
      toast.success('User updated ✓')
      setUsers(prev => prev.map(u => u._id === editModal._id ? { ...u, isActive: editActive } : u))
      setEditModal(null)
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setEditBusy(false) }
  }

  const filtered = search
    ? users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        (u.phone || '').includes(search) ||
        u._id.toString().includes(search))
    : users

  /* ══════════════════ RENDER ══════════════════ */
  return (
    <div className="users-root">

      {/* Header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          {drill
            ? <><i className="bi bi-building" style={{ color: '#ffd700' }}></i> {drill.username} — Downline</>
            : <><i className="bi bi-people-fill" style={{ color: '#39ff14' }}></i> User Management</>}
          <span className="adm-count-badge">{total}</span>
        </h1>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {drill && (
            <button className="adm-refresh-btn" style={{ color: '#39ff14' }} onClick={backToMain}>
              <i className="bi bi-arrow-left"></i> Back to Main
            </button>
          )}
          <button className="adm-refresh-btn" onClick={() => load(page)} disabled={busy}>
            <i className={`bi bi-arrow-clockwise${busy ? ' adm-spin' : ''}`}></i> Refresh
          </button>
          {!drill && (
            <button className="users-new-btn" onClick={() => setNewModal(true)}>
              <i className="bi bi-plus-lg"></i> New Account
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="users-search-wrap">
        <i className="bi bi-search users-search-icon"></i>
        <input
          className="users-search-input"
          placeholder="Search username, WhatsApp or ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {busy
        ? <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
        : filtered.length === 0
          ? <div className="adm-empty"><i className="bi bi-inbox"></i><span>No users found</span></div>
          : (
            <>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th className="users-expand-col"></th>
                      <th className="hide-sm">#</th>
                      <th>Username</th>
                      <th className="hide-md">Account ID</th>
                      <th className="hide-md">WhatsApp</th>
                      <th className="hide-sm">Type</th>
                      {!isScoped && <th className="hide-md">Share</th>}
                      <th className="hide-sm">Status</th>
                      <th className="hide-md">Created</th>
                      <th className="hide-sm">Edit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u, idx) => {
                      const r = cfg(u.role)
                      const isMain = u.role === 'main_account'
                      const drillable = !isScoped && ['company', 'agent'].includes(u.role)
                      const open = expandedId === u._id
                      return (
                        <Fragment key={u._id}>
                        <tr className={isMain ? 'users-main-row' : ''}>

                          {/* Expand (mobile only) — "i" info button */}
                          <td className="users-expand-col">
                            <button
                              type="button"
                              className={`users-expand-btn${open ? ' open' : ''}`}
                              aria-label="Show details"
                              onClick={() => setExpandedId(open ? null : u._id)}
                            >
                              <i className="bi bi-info-circle-fill"></i>
                            </button>
                          </td>

                          {/* # */}
                          <td className="hide-sm" style={{ color: '#444', fontSize: 12 }}>
                            {(page - 1) * 20 + idx + 1}
                          </td>

                          {/* Username — company/agent accounts are clickable to view their downline */}
                          <td>
                            <div className="users-name-cell">
                              <span
                                className="users-role-dot"
                                style={{ background: r.dot, boxShadow: `0 0 6px ${r.dot}` }}
                              ></span>
                              {drillable ? (
                                <button
                                  type="button"
                                  className="users-drill-link"
                                  style={{ color: r.name || '#ffd700' }}
                                  title={`View accounts created by ${u.username}`}
                                  onClick={() => openDownline(u)}
                                >
                                  {u.username}
                                  <i className="bi bi-chevron-right"></i>
                                </button>
                              ) : (
                                <span
                                  style={{
                                    fontWeight: 700,
                                    color: isMain ? '#39ff14' : r.name || '#fff',
                                  }}
                                >
                                  {u.username}
                                </span>
                              )}
                              {isMain && (
                                <span className="users-main-tag">
                                  <i className="bi bi-star-fill"></i> Main
                                </span>
                              )}
                            </div>
                          </td>

                          {/* ID */}
                          <td className="hide-md">
                            <span className="users-id-cell" title={u._id}>
                              <i className="bi bi-fingerprint" style={{ color: '#444', marginRight: 5 }}></i>
                              {u._id.toString().slice(-8).toUpperCase()}
                            </span>
                          </td>

                          {/* WhatsApp */}
                          <td className="hide-md" style={{ fontSize: 13 }}>
                            {u.phone
                              ? (
                                <span style={{ color: '#ccc', display: 'flex', alignItems: 'center', gap: 5 }}>
                                  <i className="bi bi-whatsapp" style={{ color: '#25d366' }}></i>
                                  {u.phone}
                                </span>
                              )
                              : <span style={{ color: '#333' }}>—</span>
                            }
                          </td>

                          {/* Type badge */}
                          <td className="hide-sm">
                            <span className={`adm-badge ${r.badgeCls}`}>
                              <i className={`bi ${r.icon}`} style={{ marginRight: 4 }}></i>
                              {r.label}
                            </span>
                          </td>

                          {/* Share */}
                          {!isScoped && (
                            <td className="hide-md">
                              <SharePill role={u.role} share={u.sharePercent} />
                            </td>
                          )}

                          {/* Status */}
                          <td className="hide-sm">
                            <span className={`adm-badge ${u.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}>
                              <i
                                className="bi bi-circle-fill"
                                style={{ fontSize: 7, marginRight: 5 }}
                              ></i>
                              {u.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>

                          {/* Created */}
                          <td className="hide-md" style={{ fontSize: 11, color: '#555', whiteSpace: 'nowrap' }}>
                            <i className="bi bi-calendar3" style={{ marginRight: 5, color: '#444' }}></i>
                            {fmt(u.createdAt)}
                          </td>

                          {/* Edit — main_account cannot be edited */}
                          <td className="hide-sm">
                            {isMain
                              ? <span style={{ color: '#333', fontSize: 12 }}>—</span>
                              : (
                                <button className="users-edit-btn" onClick={() => openEdit(u)}>
                                  <i className="bi bi-pencil-fill"></i>
                                </button>
                              )
                            }
                          </td>
                        </tr>

                        {/* Mobile detail box */}
                        {open && (
                          <tr className="users-detail-row">
                            <td colSpan={10}>
                              <div className="users-detail-box">
                                <div className="users-detail-item">
                                  <span className="users-detail-label">Account ID</span>
                                  <span className="users-id-cell">{u._id.toString().slice(-8).toUpperCase()}</span>
                                </div>
                                <div className="users-detail-item">
                                  <span className="users-detail-label">WhatsApp</span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#ccc' }}>
                                    <i className="bi bi-whatsapp" style={{ color: '#25d366' }}></i>
                                    {u.phone || '—'}
                                  </span>
                                </div>
                                <div className="users-detail-item">
                                  <span className="users-detail-label">Type</span>
                                  <span className={`adm-badge ${r.badgeCls}`}>
                                    <i className={`bi ${r.icon}`} style={{ marginRight: 4 }}></i>
                                    {r.label}
                                  </span>
                                </div>
                                {!isScoped && (
                                  <div className="users-detail-item">
                                    <span className="users-detail-label">Share</span>
                                    <SharePill role={u.role} share={u.sharePercent} />
                                  </div>
                                )}
                                <div className="users-detail-item">
                                  <span className="users-detail-label">Status</span>
                                  <span className={`adm-badge ${u.isActive ? 'adm-badge-green' : 'adm-badge-red'}`}>
                                    {u.isActive ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                                <div className="users-detail-item">
                                  <span className="users-detail-label">Created</span>
                                  <span style={{ fontSize: 11, color: '#888' }}>{fmt(u.createdAt)}</span>
                                </div>
                                {!isMain && (
                                  <div className="users-detail-item">
                                    <span className="users-detail-label">Edit</span>
                                    <button className="users-edit-btn" onClick={() => openEdit(u)}>
                                      <i className="bi bi-pencil-fill"></i>
                                    </button>
                                  </div>
                                )}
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

      {/* ══════════ NEW ACCOUNT MODAL ══════════ */}
      {newModal && (
        <div className="users-modal-overlay" onClick={() => setNewModal(false)}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>

            <div className="users-modal-header">
              <div className="users-modal-title">
                <div className="users-modal-icon">
                  <i className="bi bi-person-plus-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#fff' }}>Create New Account</div>
                  <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>Fill in the details below</div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setNewModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={submitNew} autoComplete="off" noValidate>
              <div className="users-modal-body">

                {/* Account Type — scoped accounts create users/agents only */}
                <div className="users-field-label">Account Type</div>
                <div
                  className="users-type-toggle"
                  style={{
                    gridTemplateColumns:
                      canMakeAdmin ? '1fr 1fr'
                      : canMakeAgent ? '1fr 1fr'
                      : '1fr',
                  }}
                >
                  <button
                    type="button"
                    className={`users-type-btn${newForm.accountType === 'user' ? ' active-user' : ''}`}
                    onClick={() => setNewForm(f => ({ ...f, accountType: 'user', sharePercent: '' }))}
                  >
                    <i className="bi bi-person-fill"></i> User Account
                  </button>
                  {canMakeAgent && (
                    <button
                      type="button"
                      className={`users-type-btn${newForm.accountType === 'agent' ? ' active-agent' : ''}`}
                      onClick={() => setNewForm(f => ({ ...f, accountType: 'agent' }))}
                    >
                      <i className="bi bi-person-badge-fill"></i> Agent Account
                    </button>
                  )}
                  {canMakeCompany && (
                    <button
                      type="button"
                      className={`users-type-btn${newForm.accountType === 'company' ? ' active-company' : ''}`}
                      onClick={() => setNewForm(f => ({ ...f, accountType: 'company' }))}
                    >
                      <i className="bi bi-building"></i> Company Account
                    </button>
                  )}
                  {canMakeAdmin && (
                    <button
                      type="button"
                      className={`users-type-btn${newForm.accountType === 'admin' ? ' active-admin' : ''}`}
                      onClick={() => setNewForm(f => ({ ...f, accountType: 'admin', sharePercent: '' }))}
                    >
                      <i className="bi bi-shield-fill-check"></i> Admin Account
                    </button>
                  )}
                </div>

                {/* Username */}
                <div className="users-field-label" style={{ marginTop: 18 }}>Username</div>
                <div className="adm-field">
                  <i className="bi bi-person-fill adm-field-icon"></i>
                  <input
                    className="adm-input"
                    type="text"
                    placeholder="Enter username"
                    value={newForm.username}
                    onChange={e => setNewForm(f => ({ ...f, username: e.target.value }))}
                    autoComplete="new-password"
                  />
                </div>

                {/* Password */}
                <div className="users-field-label">Password</div>
                <div className="adm-field">
                  <i className="bi bi-lock-fill adm-field-icon"></i>
                  <input
                    className="adm-input"
                    type={showNewPw ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={newForm.password}
                    onChange={e => setNewForm(f => ({ ...f, password: e.target.value }))}
                    autoComplete="new-password"
                  />
                  <button type="button" className="adm-eye" onClick={() => setShowNewPw(s => !s)}>
                    <i className={`bi bi-eye${showNewPw ? '' : '-slash'}`}></i>
                  </button>
                </div>

                {/* WhatsApp */}
                <div className="users-field-label">
                  WhatsApp Number <span style={{ color: '#ff6b6b', textTransform: 'none' }}>*</span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-whatsapp adm-field-icon" style={{ color: '#25d366' }}></i>
                  <input
                    className="adm-input"
                    type="tel"
                    placeholder="e.g. 03001234567"
                    value={newForm.phone}
                    onChange={e => setNewForm(f => ({ ...f, phone: e.target.value }))}
                  />
                </div>

                {/* Share % — for company and agent accounts */}
                {['company', 'agent'].includes(newForm.accountType) && (
                  <>
                    <div className="users-field-label" style={{ marginTop: 2 }}>
                      Downline Share %
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-pie-chart-fill adm-field-icon" style={{ color: '#ffd700' }}></i>
                      <input
                        className="adm-input"
                        type="number"
                        min="0"
                        max="100"
                        placeholder="e.g. 30 (means 30%)"
                        value={newForm.sharePercent}
                        onChange={e => setNewForm(f => ({ ...f, sharePercent: e.target.value }))}
                      />
                      <span style={{ color: '#ffd700', fontWeight: 800, paddingRight: 10, fontSize: 16 }}>%</span>
                    </div>
                    <div className="users-share-hint">
                      <i className="bi bi-info-circle" style={{ color: '#ffd700' }}></i>
                      This percentage will be shown in the user table under Share column.
                    </div>
                  </>
                )}

              </div>

              <div className="users-modal-footer">
                <button type="button" className="adm-btn-neutral" onClick={() => setNewModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="users-create-btn" disabled={newBusy}>
                  {newBusy
                    ? <><i className="bi bi-arrow-repeat adm-spin"></i> Creating…</>
                    : <><i className="bi bi-check-lg"></i> Create Account</>
                  }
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
                <div className="users-modal-icon" style={{ background: '#5bc8f520', color: '#5bc8f5', borderColor: '#5bc8f530' }}>
                  <i className="bi bi-pencil-fill"></i>
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#fff' }}>
                    Edit — {editModal.username}
                  </div>
                  <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
                    Change password or toggle account status
                  </div>
                </div>
              </div>
              <button className="users-modal-close" onClick={() => setEditModal(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="users-modal-body">

              {/* New Password */}
              <div className="users-field-label">
                New Password <span style={{ color: '#444', textTransform: 'none' }}>(leave blank to keep current)</span>
              </div>
              <div className="adm-field">
                <i className="bi bi-lock-fill adm-field-icon"></i>
                <input
                  className="adm-input"
                  type={showEditPw ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={editPw}
                  onChange={e => setEditPw(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" className="adm-eye" onClick={() => setShowEditPw(s => !s)}>
                  <i className={`bi bi-eye${showEditPw ? '' : '-slash'}`}></i>
                </button>
              </div>

              {/* Status */}
              <div className="users-field-label" style={{ marginTop: 18 }}>Account Status</div>
              <div className="users-status-toggle">
                <button
                  type="button"
                  className={`users-status-btn${editActive ? ' status-active' : ''}`}
                  onClick={() => setEditActive(true)}
                >
                  <i className="bi bi-circle-fill" style={{ fontSize: 9 }}></i> Active
                </button>
                <button
                  type="button"
                  className={`users-status-btn${!editActive ? ' status-inactive' : ''}`}
                  onClick={() => setEditActive(false)}
                >
                  <i className="bi bi-circle" style={{ fontSize: 9 }}></i> Inactive
                </button>
              </div>

            </div>

            <div className="users-modal-footer">
              <button className="adm-btn-neutral" onClick={() => setEditModal(null)}>Cancel</button>
              <button
                className="users-create-btn"
                disabled={editBusy}
                onClick={submitEdit}
                style={{ background: 'linear-gradient(135deg,#5bc8f5,#1a7a9a)', boxShadow: '0 0 14px #5bc8f530' }}
              >
                {editBusy
                  ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                  : <><i className="bi bi-check-lg"></i> Save Changes</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
