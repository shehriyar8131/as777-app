/**
 * Account.jsx — Profile > Profile
 * Shows: username, UID / ID, account creation date & time, phone, VIP level,
 * referral code. Only the change-password form is functional; everything
 * else is read-only account information.
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const fmtFull = (d) =>
  new Date(d).toLocaleString('en-PK', {
    day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true,
  })

export default function Account() {
  const navigate = useNavigate()
  const { user, token, authFetch, setUser, loading } = useAuth()

  const [form, setForm]     = useState({ currentPassword:'', newPassword:'', confirmPassword:'' })
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showCon, setShowCon] = useState(false)
  const [busy,  setBusy]  = useState(false)

  useEffect(() => {
    if (loading) return
    if (!user || !token) navigate('/User/Login', { replace: true })
  }, [loading]) // eslint-disable-line

  // Login response doesn't include createdAt — refresh full profile once
  useEffect(() => {
    if (!token) return
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.success) setUser(d.user) })
      .catch(() => {})
  }, [token]) // eslint-disable-line

  if (loading || !user) return null

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submitPassword = async e => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error('All fields are required'); return
    }
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match'); return }
    if (form.newPassword.length < 6)               { toast.error('Minimum 6 characters'); return }

    setBusy(true)
    try {
      const res  = await authFetch('/api/users/change-password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success('Password changed ✓')
      setForm({ currentPassword:'', newPassword:'', confirmPassword:'' })
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setBusy(false) }
  }

  const row = (icon, color, label, value, mono=false) => (
    <div className="adm-info-row">
      <span className="adm-info-label">
        <i className={`bi ${icon}`} style={{ color, marginRight:6 }}></i>{label}
      </span>
      <span className="adm-info-val" style={mono ? { fontFamily:'monospace', letterSpacing:1 } : undefined}>
        {value ?? '—'}
      </span>
    </div>
  )

  return (
    <main className="wdm-page">
      <div className="wdm-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left" />
        </button>
        <span className="wd-title">Account Details</span>
        <div style={{ width:32 }} />
      </div>

      <div className="wdm-tab-body">
        <div className="adm-settings-grid">

          {/* Account info card */}
          <div className="adm-card">
            <div className="adm-card-title"><i className="bi bi-person-badge-fill"></i> Account Info</div>
            {row('bi-person-fill',        '#39ff14', 'Username',       user.username)}
            {row('bi-hash',                '#5bc8f5', 'UID',            String(user.id || user._id || '').toUpperCase(), true)}
            {row('bi-calendar-check-fill','#ffd700', 'ID Created',     fmtFull(user.createdAt))}
            {row('bi-whatsapp',            '#25d366', 'WhatsApp',       user.phone)}
            {row('bi-gem',                 '#a78bfa', 'VIP Level',      `VIP ${user.vipLevel ?? 0}`)}
            {row('bi-people-fill',         '#ff9f43', 'Referral Code',  user.referralCode, true)}
            {row('bi-diagram-3-fill',      '#39ff14', 'Referrals',      user.referralCount ?? 0)}
          </div>

          {/* Change password card */}
          <div className="adm-card">
            <div className="adm-card-title"><i className="bi bi-lock-fill"></i> Change Password</div>
            <form onSubmit={submitPassword} noValidate autoComplete="off">
              <label className="adm-modal-label">Current Password</label>
              <div className="adm-field">
                <i className="bi bi-lock adm-field-icon"></i>
                <input name="currentPassword" type={showCur?'text':'password'} className="adm-input"
                  placeholder="Current password" value={form.currentPassword} onChange={handle} autoComplete="new-password" />
                <button type="button" className="adm-eye" onClick={()=>setShowCur(s=>!s)}>
                  <i className={`bi bi-eye${showCur?'':'-slash'}`}></i>
                </button>
              </div>
              <label className="adm-modal-label" style={{ marginTop:12 }}>New Password</label>
              <div className="adm-field">
                <i className="bi bi-lock-fill adm-field-icon"></i>
                <input name="newPassword" type={showNew?'text':'password'} className="adm-input"
                  placeholder="New password (min 6)" value={form.newPassword} onChange={handle} autoComplete="new-password" />
                <button type="button" className="adm-eye" onClick={()=>setShowNew(s=>!s)}>
                  <i className={`bi bi-eye${showNew?'':'-slash'}`}></i>
                </button>
              </div>
              <label className="adm-modal-label" style={{ marginTop:12 }}>Confirm New Password</label>
              <div className="adm-field">
                <i className="bi bi-lock-fill adm-field-icon"></i>
                <input name="confirmPassword" type={showCon?'text':'password'} className="adm-input"
                  placeholder="Confirm new password" value={form.confirmPassword} onChange={handle} autoComplete="new-password" />
                <button type="button" className="adm-eye" onClick={()=>setShowCon(s=>!s)}>
                  <i className={`bi bi-eye${showCon?'':'-slash'}`}></i>
                </button>
              </div>
              <button type="submit" className="adm-submit-btn" disabled={busy} style={{ marginTop:20 }}>
                {busy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</> : <><i className="bi bi-check-lg"></i> Update Password</>}
              </button>
            </form>
          </div>

        </div>
      </div>
    </main>
  )
}
