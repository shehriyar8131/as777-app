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

  /* Section component to avoid repetition */
  const BonusSection = ({ title, icon, color, desc, enabledKey, showMinKey, showMaxKey, amountKey }) => {
    const enabled = cfg[enabledKey]
    return (
      <div className="settings-bonus-section">
        <div className="settings-bonus-head">
          <div>
            <div style={{ fontWeight:700, color:'#fff', fontSize:15 }}>
              <i className={`bi ${icon}`} style={{ color, marginRight:8 }}></i>
              {title}
            </div>
            <div style={{ fontSize:12, color:'#666', marginTop:4 }}>{desc}</div>
          </div>
          <div className="users-status-toggle" style={{ width:150, flexShrink:0 }}>
            <button type="button"
              className={`users-status-btn${enabled ? ' status-active' : ''}`}
              onClick={() => setC(enabledKey, true)}>
              <i className="bi bi-circle-fill" style={{ fontSize:9 }}></i> ON
            </button>
            <button type="button"
              className={`users-status-btn${!enabled ? ' status-inactive' : ''}`}
              onClick={() => setC(enabledKey, false)}>
              <i className="bi bi-circle" style={{ fontSize:9 }}></i> OFF
            </button>
          </div>
        </div>

        {enabled && (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginTop:14 }}>

              {/* Show Min */}
              <div>
                <div className="users-field-label">
                  Show Min (PKR)
                  <span style={{ color:'#555', textTransform:'none', marginLeft:4, fontSize:10 }}>
                    display range start
                  </span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-chevron-double-left adm-field-icon" style={{ color:'#5bc8f5' }}></i>
                  <input className="adm-input" type="number" min="0" placeholder="e.g. 20"
                    value={cfg[showMinKey]}
                    onChange={e => setC(showMinKey, Number(e.target.value))} />
                </div>
              </div>

              {/* Show Max */}
              <div>
                <div className="users-field-label">
                  Show Max (PKR)
                  <span style={{ color:'#555', textTransform:'none', marginLeft:4, fontSize:10 }}>
                    display range end
                  </span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-chevron-double-right adm-field-icon" style={{ color:'#5bc8f5' }}></i>
                  <input className="adm-input" type="number" min="0" placeholder="e.g. 999"
                    value={cfg[showMaxKey]}
                    onChange={e => setC(showMaxKey, Number(e.target.value))} />
                </div>
              </div>

              {/* Actual Credit */}
              <div>
                <div className="users-field-label">
                  Actual Credit (PKR)
                  <span style={{ color:'#ff6b6b', textTransform:'none', marginLeft:4, fontSize:10 }}>
                    credited to wallet
                  </span>
                </div>
                <div className="adm-field">
                  <i className="bi bi-currency-rupee adm-field-icon" style={{ color:'#39ff14' }}></i>
                  <input className="adm-input" type="number" min="0" placeholder="e.g. 50"
                    value={cfg[amountKey]}
                    onChange={e => setC(amountKey, Number(e.target.value))} />
                </div>
              </div>

            </div>

            {/* Preview */}
            <div style={{ fontSize:11, color:'#888', marginTop:8, padding:'8px 12px', background:'#111', borderRadius:8, display:'flex', gap:16, flexWrap:'wrap' }}>
              <span>
                <i className="bi bi-eye" style={{ color:'#5bc8f5', marginRight:4 }}></i>
                User sees: <b style={{ color:'#fff' }}>PKR {Number(cfg[showMinKey]||0).toLocaleString()} – {Number(cfg[showMaxKey]||0).toLocaleString()}</b>
              </span>
              <span>
                <i className="bi bi-currency-rupee" style={{ color:'#39ff14', marginRight:4 }}></i>
                Actually credited: <b style={{ color:'#39ff14' }}>PKR {Number(cfg[amountKey]||0).toLocaleString()}</b>
              </span>
            </div>
          </>
        )}
      </div>
    )
  }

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
        <div className="adm-card" style={{ maxWidth:680 }}>

          <BonusSection
            title="Sign Up Bonus"
            icon="bi-person-plus-fill"
            color="#5bc8f5"
            desc="Auto-credited when a new user registers"
            enabledKey="signupBonusEnabled"
            showMinKey="signupBonusShowMin"
            showMaxKey="signupBonusShowMax"
            amountKey="signupBonusAmount"
          />

          <div style={{ height:1, background:'#ffffff08', margin:'22px 0' }}></div>

          <BonusSection
            title="First Deposit / App Install Bonus"
            icon="bi-phone-fill"
            color="#ffd700"
            desc="Claimable after user's first deposit is approved"
            enabledKey="firstDepositBonusEnabled"
            showMinKey="firstDepositBonusShowMin"
            showMaxKey="firstDepositBonusShowMax"
            amountKey="firstDepositBonusAmount"
          />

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
