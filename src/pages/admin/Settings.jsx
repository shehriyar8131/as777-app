import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Settings() {
  const { authFetch, user } = useOutletContext()

  /* ── Change Password ── */
  const [pwForm, setPwForm]   = useState({ currentPassword:'', newPassword:'', confirmPassword:'' })
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showCon, setShowCon] = useState(false)
  const [pwBusy,  setPwBusy]  = useState(false)

  /* ── Site Settings ── */
  const [cfg,     setCfg]     = useState(null)
  const [cfgBusy, setCfgBusy] = useState(true)
  const [cfgSaving, setCfgSaving] = useState(false)

  /* load settings */
  useEffect(() => {
    authFetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { if (d.success) setCfg(d.settings) })
      .catch(() => {})
      .finally(() => setCfgBusy(false))
  }, []) // eslint-disable-line

  const handlePw = e => setPwForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submitPw = async e => {
    e.preventDefault()
    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      toast.error('All fields are required'); return
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match'); return
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Minimum 6 characters'); return
    }
    setPwBusy(true)
    try {
      const res  = await authFetch('/api/users/change-password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      toast.success('Password changed ✓')
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' })
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setPwBusy(false) }
  }

  const saveCfg = async () => {
    setCfgSaving(true)
    try {
      const res  = await authFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(cfg),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setCfg(data.settings)
      toast.success('Settings saved ✓')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setCfgSaving(false) }
  }

  const setC = (key, val) => setCfg(prev => ({ ...prev, [key]: val }))

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-gear-fill" style={{ color:'#39ff14' }}></i> Settings
        </h1>
      </div>

      <div className="adm-settings-grid">

        {/* ── Account Info ── */}
        <div className="adm-card">
          <div className="adm-card-title"><i className="bi bi-person-circle"></i> Account Info</div>
          <div className="adm-info-row">
            <span className="adm-info-label">Username</span>
            <span className="adm-info-val">{user?.username}</span>
          </div>
          <div className="adm-info-row">
            <span className="adm-info-label">Role</span>
            <span className={`adm-badge ${user?.role === 'main_account' ? 'adm-badge-green' : 'adm-badge-red'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* ── Change Password ── */}
        <div className="adm-card">
          <div className="adm-card-title"><i className="bi bi-lock-fill"></i> Change Password</div>
          <form onSubmit={submitPw} noValidate autoComplete="off">
            <label className="adm-modal-label">Current Password</label>
            <div className="adm-field">
              <i className="bi bi-lock adm-field-icon"></i>
              <input name="currentPassword" type={showCur?'text':'password'} className="adm-input"
                placeholder="Current password" value={pwForm.currentPassword} onChange={handlePw} autoComplete="new-password" />
              <button type="button" className="adm-eye" onClick={()=>setShowCur(s=>!s)}>
                <i className={`bi bi-eye${showCur?'':'-slash'}`}></i>
              </button>
            </div>
            <label className="adm-modal-label" style={{ marginTop:12 }}>New Password</label>
            <div className="adm-field">
              <i className="bi bi-lock-fill adm-field-icon"></i>
              <input name="newPassword" type={showNew?'text':'password'} className="adm-input"
                placeholder="New password (min 6)" value={pwForm.newPassword} onChange={handlePw} autoComplete="new-password" />
              <button type="button" className="adm-eye" onClick={()=>setShowNew(s=>!s)}>
                <i className={`bi bi-eye${showNew?'':'-slash'}`}></i>
              </button>
            </div>
            <label className="adm-modal-label" style={{ marginTop:12 }}>Confirm New Password</label>
            <div className="adm-field">
              <i className="bi bi-lock-fill adm-field-icon"></i>
              <input name="confirmPassword" type={showCon?'text':'password'} className="adm-input"
                placeholder="Confirm new password" value={pwForm.confirmPassword} onChange={handlePw} autoComplete="new-password" />
              <button type="button" className="adm-eye" onClick={()=>setShowCon(s=>!s)}>
                <i className={`bi bi-eye${showCon?'':'-slash'}`}></i>
              </button>
            </div>
            <button type="submit" className="adm-submit-btn" disabled={pwBusy} style={{ marginTop:20 }}>
              {pwBusy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</> : <><i className="bi bi-check-lg"></i> Update Password</>}
            </button>
          </form>
        </div>

        {/* ── Automatic Bonuses ── */}
        <div className="adm-card" style={{ gridColumn: '1 / -1' }}>
          <div className="adm-card-title">
            <i className="bi bi-gift-fill" style={{ color:'#39ff14' }}></i> Automatic Bonuses
          </div>

          {cfgBusy ? (
            <div className="adm-loading" style={{ padding:'20px 0' }}>
              <i className="bi bi-arrow-repeat adm-spin"></i>
            </div>
          ) : cfg ? (
            <>
              {/* Sign Up Bonus */}
              <div className="settings-bonus-section">
                <div className="settings-bonus-head">
                  <div>
                    <div style={{ fontWeight:700, color:'#fff', fontSize:14 }}>
                      <i className="bi bi-person-plus-fill" style={{ color:'#5bc8f5', marginRight:6 }}></i>
                      Sign Up Bonus
                    </div>
                    <div style={{ fontSize:11, color:'#666', marginTop:3 }}>
                      Automatically given to every new user on registration
                    </div>
                  </div>
                  <div className="users-status-toggle" style={{ width:160 }}>
                    <button type="button"
                      className={`users-status-btn${cfg.signupBonusEnabled?' status-active':''}`}
                      onClick={()=>setC('signupBonusEnabled',true)}>
                      <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> ON
                    </button>
                    <button type="button"
                      className={`users-status-btn${!cfg.signupBonusEnabled?' status-inactive':''}`}
                      onClick={()=>setC('signupBonusEnabled',false)}>
                      <i className="bi bi-circle" style={{ fontSize:9 }}></i> OFF
                    </button>
                  </div>
                </div>
                {cfg.signupBonusEnabled && (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:12 }}>
                    <div>
                      <div className="users-field-label">Min Amount (PKR)</div>
                      <div className="adm-field">
                        <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#39ff14' }}></i>
                        <input className="adm-input" type="number" min="0" placeholder="20"
                          value={cfg.signupBonusMin} onChange={e=>setC('signupBonusMin', Number(e.target.value))} />
                      </div>
                    </div>
                    <div>
                      <div className="users-field-label">Max Amount (PKR)</div>
                      <div className="adm-field">
                        <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#39ff14' }}></i>
                        <input className="adm-input" type="number" min="0" placeholder="999"
                          value={cfg.signupBonusMax} onChange={e=>setC('signupBonusMax', Number(e.target.value))} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div style={{ height:1, background:'#ffffff08', margin:'20px 0' }}></div>

              {/* First Deposit Bonus */}
              <div className="settings-bonus-section">
                <div className="settings-bonus-head">
                  <div>
                    <div style={{ fontWeight:700, color:'#fff', fontSize:14 }}>
                      <i className="bi bi-phone-fill" style={{ color:'#ffd700', marginRight:6 }}></i>
                      First Deposit / App Install Bonus
                    </div>
                    <div style={{ fontSize:11, color:'#666', marginTop:3 }}>
                      Automatically given when a user's first deposit is approved
                    </div>
                  </div>
                  <div className="users-status-toggle" style={{ width:160 }}>
                    <button type="button"
                      className={`users-status-btn${cfg.firstDepositBonusEnabled?' status-active':''}`}
                      onClick={()=>setC('firstDepositBonusEnabled',true)}>
                      <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> ON
                    </button>
                    <button type="button"
                      className={`users-status-btn${!cfg.firstDepositBonusEnabled?' status-inactive':''}`}
                      onClick={()=>setC('firstDepositBonusEnabled',false)}>
                      <i className="bi bi-circle" style={{ fontSize:9 }}></i> OFF
                    </button>
                  </div>
                </div>
                {cfg.firstDepositBonusEnabled && (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:12 }}>
                    <div>
                      <div className="users-field-label">Min Amount (PKR)</div>
                      <div className="adm-field">
                        <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#ffd700' }}></i>
                        <input className="adm-input" type="number" min="0" placeholder="100"
                          value={cfg.firstDepositBonusMin} onChange={e=>setC('firstDepositBonusMin', Number(e.target.value))} />
                      </div>
                    </div>
                    <div>
                      <div className="users-field-label">Max Amount (PKR)</div>
                      <div className="adm-field">
                        <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#ffd700' }}></i>
                        <input className="adm-input" type="number" min="0" placeholder="999"
                          value={cfg.firstDepositBonusMax} onChange={e=>setC('firstDepositBonusMax', Number(e.target.value))} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button className="adm-submit-btn" onClick={saveCfg} disabled={cfgSaving} style={{ marginTop:20 }}>
                {cfgSaving
                  ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
                  : <><i className="bi bi-check-lg"></i> Save Bonus Settings</>}
              </button>
            </>
          ) : (
            <p style={{ color:'#666', fontSize:13 }}>Failed to load settings</p>
          )}
        </div>

      </div>
    </div>
  )
}
