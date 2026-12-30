import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function InviteBonus() {
  const { authFetch } = useOutletContext()
  const [cfg,    setCfg]    = useState(null)
  const [busy,   setBusy]   = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    authFetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { if (d.success) setCfg(d.settings) })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setBusy(false))
  }, []) // eslint-disable-line

  const setC = (key, val) => setCfg(prev => ({ ...prev, [key]: val }))

  const save = async () => {
    setSaving(true)
    try {
      const res  = await authFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          inviteBonusEnabled: cfg.inviteBonusEnabled,
          inviteBonusShowMin: cfg.inviteBonusShowMin,
          inviteBonusShowMax: cfg.inviteBonusShowMax,
          inviteBonusAmount:  cfg.inviteBonusAmount,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setCfg(data.settings)
      toast.success('Invite bonus settings saved ✓')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="users-root">

      {/* Page header */}
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-share-fill" style={{ color: '#39ff14' }}></i>
          Invite Bonus Settings
        </h1>
      </div>

      {busy ? (
        <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
      ) : !cfg ? (
        <div className="adm-empty"><span>Failed to load settings</span></div>
      ) : (
        <div className="adm-card" style={{ maxWidth: 660 }}>

          {/* ── Info banner ── */}
          <div style={{
            background: '#39ff1410', border: '1px solid #39ff1430',
            borderRadius: 10, padding: '12px 16px', marginBottom: 24,
            display: 'flex', gap: 10, alignItems: 'flex-start',
          }}>
            <i className="bi bi-info-circle-fill" style={{ color: '#39ff14', fontSize: 16, marginTop: 2, flexShrink: 0 }}></i>
            <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.6 }}>
              Jab koi user kisi ko refer kare aur woh register ho jaye,
              toh refer karne wale user ko yeh bonus miltay ga.{' '}
              <b style={{ color: '#fff' }}>Show Min/Max</b> woh range hai jo user ko dikhti hai,
              jabke <b style={{ color: '#39ff14' }}>Actual Amount</b> wallet mein credit hoti hai.
            </div>
          </div>

          {/* ── ON / OFF toggle ── */}
          <div className="settings-bonus-section" style={{ marginBottom: 0 }}>
            <div className="settings-bonus-head">
              <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>
                  <i className="bi bi-share-fill" style={{ color: '#39ff14', marginRight: 8 }}></i>
                  Invite / Referral Bonus
                </div>
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                  Har successful referral par refer karne wale ko bonus
                </div>
              </div>
              <div className="users-status-toggle" style={{ width: 150, flexShrink: 0 }}>
                <button type="button"
                  className={`users-status-btn${cfg.inviteBonusEnabled ? ' status-active' : ''}`}
                  onClick={() => setC('inviteBonusEnabled', true)}>
                  <i className="bi bi-circle-fill" style={{ fontSize: 9 }}></i> ON
                </button>
                <button type="button"
                  className={`users-status-btn${!cfg.inviteBonusEnabled ? ' status-inactive' : ''}`}
                  onClick={() => setC('inviteBonusEnabled', false)}>
                  <i className="bi bi-circle" style={{ fontSize: 9 }}></i> OFF
                </button>
              </div>
            </div>

            {/* ── Fields (only shown when enabled) ── */}
            {cfg.inviteBonusEnabled && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 18 }}>

                  {/* Show Min */}
                  <div>
                    <div className="users-field-label">
                      Show Min (PKR)
                      <span style={{ color: '#555', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                        display range start
                      </span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-chevron-double-left adm-field-icon" style={{ color: '#5bc8f5' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 300"
                        value={cfg.inviteBonusShowMin}
                        onChange={e => setC('inviteBonusShowMin', Number(e.target.value))} />
                    </div>
                  </div>

                  {/* Show Max */}
                  <div>
                    <div className="users-field-label">
                      Show Max (PKR)
                      <span style={{ color: '#555', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                        display range end
                      </span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-chevron-double-right adm-field-icon" style={{ color: '#5bc8f5' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 999"
                        value={cfg.inviteBonusShowMax}
                        onChange={e => setC('inviteBonusShowMax', Number(e.target.value))} />
                    </div>
                  </div>

                  {/* Actual Amount */}
                  <div>
                    <div className="users-field-label">
                      Actual Amount (PKR)
                      <span style={{ color: '#ff6b6b', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                        wallet mein credit
                      </span>
                    </div>
                    <div className="adm-field">
                      <i className="bi bi-currency-rupee adm-field-icon" style={{ color: '#39ff14' }}></i>
                      <input className="adm-input" type="number" min="0" placeholder="e.g. 600"
                        value={cfg.inviteBonusAmount}
                        onChange={e => setC('inviteBonusAmount', Number(e.target.value))} />
                    </div>
                  </div>

                </div>

                {/* Live preview */}
                <div style={{
                  fontSize: 12, color: '#888', marginTop: 12,
                  padding: '10px 14px', background: '#111', borderRadius: 8,
                  display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center',
                }}>
                  <span>
                    <i className="bi bi-eye" style={{ color: '#5bc8f5', marginRight: 5 }}></i>
                    User ko dikhega:{' '}
                    <b style={{ color: '#fff' }}>
                      PKR {Number(cfg.inviteBonusShowMin || 0).toLocaleString()} – {Number(cfg.inviteBonusShowMax || 0).toLocaleString()}
                    </b>
                  </span>
                  <span>
                    <i className="bi bi-currency-rupee" style={{ color: '#39ff14', marginRight: 5 }}></i>
                    Actually milega:{' '}
                    <b style={{ color: '#39ff14' }}>PKR {Number(cfg.inviteBonusAmount || 0).toLocaleString()}</b>
                  </span>
                </div>

                {/* Validation warning */}
                {cfg.inviteBonusAmount > cfg.inviteBonusShowMax && (
                  <div style={{
                    marginTop: 10, padding: '8px 12px', background: '#ff6b6b15',
                    border: '1px solid #ff6b6b40', borderRadius: 8,
                    fontSize: 12, color: '#ff6b6b', display: 'flex', gap: 8, alignItems: 'center',
                  }}>
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    Actual amount show max se zyada hai — user ko galat impression jayega.
                  </div>
                )}
                {cfg.inviteBonusAmount < cfg.inviteBonusShowMin && cfg.inviteBonusAmount > 0 && (
                  <div style={{
                    marginTop: 10, padding: '8px 12px', background: '#ffd70015',
                    border: '1px solid #ffd70040', borderRadius: 8,
                    fontSize: 12, color: '#ffd700', display: 'flex', gap: 8, alignItems: 'center',
                  }}>
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    Actual amount show min se kam hai — user disappointed ho sakta hai.
                  </div>
                )}

              </>
            )}
          </div>

          {/* Save button */}
          <button
            className="adm-submit-btn"
            onClick={save}
            disabled={saving}
            style={{ marginTop: 28 }}
          >
            {saving
              ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
              : <><i className="bi bi-check-lg"></i> Save Settings</>}
          </button>

        </div>
      )}
    </div>
  )
}
