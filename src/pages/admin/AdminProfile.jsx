import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function AdminProfile() {
  const { authFetch, user } = useOutletContext()

  const [form, setForm]       = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showCon, setShowCon] = useState(false)
  const [busy, setBusy]       = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error('All fields are required'); return
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match'); return
    }
    if (form.newPassword.length < 6) {
      toast.error('Minimum 6 characters required'); return
    }
    setBusy(true)
    try {
      const res  = await authFetch('/api/users/change-password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success('Password changed successfully ✓')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.message || 'Failed')
    } finally { setBusy(false) }
  }

  return (
    <div className="adm-profile-root">

      {/* Page header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-person-circle" style={{ color: '#39ff14' }}></i>
          Profile
        </h1>
      </div>

      <div className="adm-profile-grid">

        {/* ── Account info card ── */}
        <div className="adm-profile-card">
          <div className="adm-profile-avatar-wrap">
            <div className="adm-profile-avatar-big">
              <i className="bi bi-person-fill"></i>
            </div>
            <div className="adm-profile-avatar-glow"></div>
          </div>

          <div className="adm-profile-name">{user?.username}</div>
          <div className="adm-profile-role-row">
            <span className="adm-badge adm-badge-red">
              <i className="bi bi-shield-fill-check" style={{ marginRight: 4 }}></i>
              {user?.role}
            </span>
          </div>

          <div className="adm-profile-info-list">
            <div className="adm-profile-info-item">
              <i className="bi bi-person-fill"></i>
              <span className="adm-profile-info-label">Username</span>
              <span className="adm-profile-info-val">{user?.username}</span>
            </div>
            <div className="adm-profile-info-item">
              <i className="bi bi-shield-fill-check"></i>
              <span className="adm-profile-info-label">Role</span>
              <span className="adm-profile-info-val" style={{ color: '#ff6b6b' }}>{user?.role}</span>
            </div>
            <div className="adm-profile-info-item">
              <i className="bi bi-circle-fill" style={{ color: '#39ff14', fontSize: 10 }}></i>
              <span className="adm-profile-info-label">Status</span>
              <span className="adm-profile-info-val" style={{ color: '#39ff14' }}>Active</span>
            </div>
          </div>
        </div>

        {/* ── Change password card ── */}
        <div className="adm-card">
          <div className="adm-card-title">
            <i className="bi bi-lock-fill"></i> Change Password
          </div>

          <form onSubmit={submit} noValidate autoComplete="off">

            <label className="adm-modal-label">Current Password</label>
            <div className="adm-field">
              <i className="bi bi-lock adm-field-icon"></i>
              <input
                name="currentPassword"
                type={showCur ? 'text' : 'password'}
                className="adm-input"
                placeholder="Enter current password"
                value={form.currentPassword}
                onChange={handle}
                autoComplete="new-password"
              />
              <button type="button" className="adm-eye" onClick={() => setShowCur(s => !s)}>
                <i className={`bi bi-eye${showCur ? '' : '-slash'}`}></i>
              </button>
            </div>

            <label className="adm-modal-label" style={{ marginTop: 14 }}>New Password</label>
            <div className="adm-field">
              <i className="bi bi-lock-fill adm-field-icon"></i>
              <input
                name="newPassword"
                type={showNew ? 'text' : 'password'}
                className="adm-input"
                placeholder="Enter new password (min 6)"
                value={form.newPassword}
                onChange={handle}
                autoComplete="new-password"
              />
              <button type="button" className="adm-eye" onClick={() => setShowNew(s => !s)}>
                <i className={`bi bi-eye${showNew ? '' : '-slash'}`}></i>
              </button>
            </div>

            <label className="adm-modal-label" style={{ marginTop: 14 }}>Confirm New Password</label>
            <div className="adm-field">
              <i className="bi bi-lock-fill adm-field-icon"></i>
              <input
                name="confirmPassword"
                type={showCon ? 'text' : 'password'}
                className="adm-input"
                placeholder="Confirm new password"
                value={form.confirmPassword}
                onChange={handle}
                autoComplete="new-password"
              />
              <button type="button" className="adm-eye" onClick={() => setShowCon(s => !s)}>
                <i className={`bi bi-eye${showCon ? '' : '-slash'}`}></i>
              </button>
            </div>

            <button
              type="submit"
              className="adm-submit-btn"
              disabled={busy}
              style={{ marginTop: 22 }}
            >
              {busy
                ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                : <><i className="bi bi-check-lg"></i> Update Password</>
              }
            </button>

          </form>
        </div>

      </div>
    </div>
  )
}
