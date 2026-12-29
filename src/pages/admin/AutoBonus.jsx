import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function AutoBonus() {
  const { authFetch } = useOutletContext()
  const [cfg,    setCfg]    = useState(null)
  const [busy,   setBusy]   = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    authFetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { if (d.success) setCfg(d.settings) })
      .catch(() => {})
      .finally(() => setBusy(false))
  }, []) // eslint-disable-line

  const setC = (key, val) => setCfg(prev => ({ ...prev, [key]: val }))

  const save = async () => {
    setSaving(true)
    try {
      const res  = await authFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(cfg),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setCfg(data.settings)
      toast.success('Auto bonus settings saved ✓')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setSaving(false) }
  }

  /* helper: preview of what user will see on Mission tab */
  const preview = (display, actual) => `Shown to user: PKR ${Number(display||0).toLocaleString()}  |  Actually credited: PKR ${Number(actual||0).toLocaleString()}`

  return (
    <div className="users-root">
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-stars" style={{ color:'#39ff14' }}></i>
          Auto Bonus Settings
        </h1>
      </div>

      {busy ? (
        <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
      ) : !cfg ? (
        <div className="adm-empty"><span>Failed to load settings</span></div>
      ) : (
        <div className="adm-card" style={{ maxWidth:600 }}>

          {/* ── Sign Up Bonus ── */}
          <div className="settings-bonus-section">
            <div className="settings-bonus-head">
              <div>
                <div style={{ fontWeight:700, color:'#fff', fontSize:15 }}>
                  <i className="bi bi-person-plus-fill" style={{ color:'#5bc8f5', marginRight:8 }}></i>
                  Sign Up Bonus
                </div>
                <div style={{ fontSize:12, color:'#666', marginTop:4 }}>
                  Auto-credited when a new user registers
                </div>
              </div>
              <div className="users-status-toggle" style={{ width:150, flexShrink:0 }}>
                <button type="button"
                  className={`users-status-btn${cfg.signupBonusEnabled ? ' status-active' : ''}`}
                  onClick={() => setC('signupBonusEnabled', true)}>
                  <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> ON
                </button>
                <button type="button"
                  className={`users-status-btn${!cfg.signupBonusEnabled ? ' status-inactive' : ''}`}
                  onClick={() => setC('signupBonusEnabled', false)}>
                  <i className="bi bi-circle" style={{ fontSize:9 }}></i> OFF
                </button>
              </div>
            </div>

            {cfg.signupBonusEnabled && (
              <>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14 }}>
                  <div>
                    <div className="users-field-label">
                      Show Amount (PKR)
                      <span style={{ color:'#555', textTransform:'none', marginLeft:4, fontSize:10 }}>shown on Mission tab</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-eye adm-field-icon" style={{ color:'#5bc8f5' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 999"
                        value={cfg.signupBonusDisplay}
                        onChange={e => setC('signupBonusDisplay', Number(e.target.value))} />
                    </div>
                  </div>
                  <div>
                    <div className="users-field-label">
                      Actual Bonus (PKR)
                      <span style={{ color:'#ff6b6b', textTransform:'none', marginLeft:4, fontSize:10 }}>credited to user</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#39ff14' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 20"
                        value={cfg.signupBonusAmount}
                        onChange={e => setC('signupBonusAmount', Number(e.target.value))} />
                    </div>
                  </div>
                </div>
                <div style={{ fontSize:11, color:'#666', marginTop:6, padding:'8px 10px', background:'#111', borderRadius:8 }}>
                  <i className="bi bi-info-circle" style={{ color:'#5bc8f5', marginRight:5 }}></i>
                  {preview(cfg.signupBonusDisplay, cfg.signupBonusAmount)}
                </div>
              </>
            )}
          </div>

          <div style={{ height:1, background:'#ffffff08', margin:'22px 0' }}></div>

          {/* ── First Deposit Bonus ── */}
          <div className="settings-bonus-section">
            <div className="settings-bonus-head">
              <div>
                <div style={{ fontWeight:700, color:'#fff', fontSize:15 }}>
                  <i className="bi bi-phone-fill" style={{ color:'#ffd700', marginRight:8 }}></i>
                  First Deposit / App Install Bonus
                </div>
                <div style={{ fontSize:12, color:'#666', marginTop:4 }}>
                  Auto-credited when user's first deposit is approved
                </div>
              </div>
              <div className="users-status-toggle" style={{ width:150, flexShrink:0 }}>
                <button type="button"
                  className={`users-status-btn${cfg.firstDepositBonusEnabled ? ' status-active' : ''}`}
                  onClick={() => setC('firstDepositBonusEnabled', true)}>
                  <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> ON
                </button>
                <button type="button"
                  className={`users-status-btn${!cfg.firstDepositBonusEnabled ? ' status-inactive' : ''}`}
                  onClick={() => setC('firstDepositBonusEnabled', false)}>
                  <i className="bi bi-circle" style={{ fontSize:9 }}></i> OFF
                </button>
              </div>
            </div>

            {cfg.firstDepositBonusEnabled && (
              <>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14 }}>
                  <div>
                    <div className="users-field-label">
                      Show Amount (PKR)
                      <span style={{ color:'#555', textTransform:'none', marginLeft:4, fontSize:10 }}>shown on Mission tab</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-eye adm-field-icon" style={{ color:'#5bc8f5' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 999"
                        value={cfg.firstDepositBonusDisplay}
                        onChange={e => setC('firstDepositBonusDisplay', Number(e.target.value))} />
                    </div>
                  </div>
                  <div>
                    <div className="users-field-label">
                      Actual Bonus (PKR)
                      <span style={{ color:'#ff6b6b', textTransform:'none', marginLeft:4, fontSize:10 }}>credited to user</span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#ffd700' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 100"
                        value={cfg.firstDepositBonusAmount}
                        onChange={e => setC('firstDepositBonusAmount', Number(e.target.value))} />
                    </div>
                  </div>
                </div>
                <div style={{ fontSize:11, color:'#666', marginTop:6, padding:'8px 10px', background:'#111', borderRadius:8 }}>
                  <i className="bi bi-info-circle" style={{ color:'#ffd700', marginRight:5 }}></i>
                  {preview(cfg.firstDepositBonusDisplay, cfg.firstDepositBonusAmount)}
                </div>
              </>
            )}
          </div>

          <button className="adm-submit-btn" onClick={save} disabled={saving} style={{ marginTop:24 }}>
            {saving
              ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
              : <><i className="bi bi-check-lg"></i> Save Settings</>}
          </button>

        </div>
      )}
    </div>
  )
}
