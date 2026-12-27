import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Settings() {
  const { authFetch, user } = useAuth()

  const [form, setForm]       = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showCon, setShowCon] = useState(false)
  const [busy, setBusy]       = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error('All fields are required')
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (form.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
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
      toast.error(err.message || 'Failed to change password')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">Settings</h1>
      </div>

      <div className="adm-settings-grid">
        {/* Account info card */}
        <div className="adm-card">
          <div className="adm-card-title">
            <i className="bi bi-person-circle"></i> Account Info
          </div>
          <div className="adm-info-row">
            <span className="adm-info-label">Username</span>
            <span className="adm-info-val">{user?.username}</span>
          </div>
          <div className="adm-info-row">
            <span className="adm-info-label">Role</span>
            <span className="adm-badge adm-badge-red">Admin</span>
          </div>
        </div>

        {/* Change password card */}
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
                placeholder="Current password"
                value={form.currentPassword}
                onChange={handle}
                autoComplete="new-password"
              />
              <button type="button" className="adm-eye" onClick={() => setShowCur(s => !s)}>
                <i className={`bi bi-eye${showCur ? '' : '-slash'}`}></i>
              </button>
            </div>

            <label className="adm-modal-label" style={{ marginTop: 12 }}>New Password</label>
            <div className="adm-field">
              <i className="bi bi-lock-fill adm-field-icon"></i>
              <input
                name="newPassword"
                type={showNew ? 'text' : 'password'}
                className="adm-input"
                placeholder="New password (min 6 chars)"
                value={form.newPassword}
                onChange={handle}
                autoComplete="new-password"
              />
              <button type="button" className="adm-eye" onClick={() => setShowNew(s => !s)}>
                <i className={`bi bi-eye${showNew ? '' : '-slash'}`}></i>
              </button>
            </div>

            <label className="adm-modal-label" style={{ marginTop: 12 }}>Confirm New Password</label>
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

            <button type="submit" className="adm-submit-btn" disabled={busy} style={{ marginTop: 20 }}>
              {busy
                ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                : <><i className="bi bi-check-lg"></i> Update Password</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
