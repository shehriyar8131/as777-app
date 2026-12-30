import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const EMPTY_TIER = { minDeposit: '', maxDeposit: '', bonusAmount: '', showMin: '', showMax: '' }

export default function ReferralDepositBonus() {
  const { authFetch } = useOutletContext()
  const [enabled, setEnabled] = useState(false)
  const [tiers,   setTiers]   = useState([])
  const [busy,    setBusy]    = useState(true)
  const [saving,  setSaving]  = useState(false)

  /* ── load ── */
  useEffect(() => {
    authFetch('/api/admin/referral-bonus-settings')
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setEnabled(d.settings.enabled)
          setTiers(d.settings.tiers.map(t => ({
            _id:         t._id,
            minDeposit:  String(t.minDeposit),
            maxDeposit:  t.maxDeposit != null ? String(t.maxDeposit) : '',
            bonusAmount: String(t.bonusAmount),
            showMin:     String(t.showMin),
            showMax:     String(t.showMax),
          })))
        }
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setBusy(false))
  }, []) // eslint-disable-line

  /* ── tier helpers ── */
  const addTier = () => setTiers(t => [...t, { ...EMPTY_TIER, _key: Date.now() }])
  const removeTier = (i) => setTiers(t => t.filter((_, idx) => idx !== i))
  const updateTier = (i, field, val) =>
    setTiers(t => t.map((tier, idx) => idx === i ? { ...tier, [field]: val } : tier))

  /* ── save ── */
  const save = async () => {
    // basic validation
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i]
      if (t.minDeposit === '' || t.bonusAmount === '') {
        toast.error(`Tier ${i + 1}: Min Deposit aur Bonus Amount required`); return
      }
      if (Number(t.bonusAmount) < 1) {
        toast.error(`Tier ${i + 1}: Bonus Amount kam az kam 1 hona chahiye`); return
      }
      if (t.maxDeposit !== '' && Number(t.maxDeposit) <= Number(t.minDeposit)) {
        toast.error(`Tier ${i + 1}: Max Deposit, Min Deposit se zyada hona chahiye`); return
      }
    }

    setSaving(true)
    try {
      const res = await authFetch('/api/admin/referral-bonus-settings', {
        method: 'PATCH',
        body: JSON.stringify({
          enabled,
          tiers: tiers.map(t => ({
            minDeposit:  Number(t.minDeposit)  || 0,
            maxDeposit:  t.maxDeposit !== '' ? Number(t.maxDeposit) : null,
            bonusAmount: Number(t.bonusAmount) || 0,
            showMin:     Number(t.showMin)     || 0,
            showMax:     Number(t.showMax)     || 0,
          })),
        }),
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success('Settings saved ✓')
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setSaving(false) }
  }

  /* ── render ── */
  return (
    <div className="users-root">

      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-person-plus-fill" style={{ color: '#39ff14' }}></i>
          Referral Deposit Bonus
        </h1>
      </div>

      {busy ? (
        <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
      ) : (
        <div className="adm-card" style={{ maxWidth: 700 }}>

          {/* Info box */}
          <div style={{
            background: '#39ff1410', border: '1px solid #39ff1430',
            borderRadius: 10, padding: '12px 16px', marginBottom: 24,
            display: 'flex', gap: 10, alignItems: 'flex-start',
          }}>
            <i className="bi bi-info-circle-fill" style={{ color: '#39ff14', fontSize: 16, marginTop: 2, flexShrink: 0 }}></i>
            <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.7 }}>
              Jab aapka referred user (jo aapke invite link se join hua) deposit kare, to <b style={{ color: '#fff' }}>uske referrer (inviter)</b> ko neeche defined tier ke mutabiq bonus milega.<br />
              Yeh bonus referrer ke <b style={{ color: '#39ff14' }}>Unclaimed tab</b> mein jayega jahan se woh claim kar sakta hai.
            </div>
          </div>

          {/* ON/OFF */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>
                <i className="bi bi-toggles" style={{ color: '#39ff14', marginRight: 8 }}></i>
                Referral Deposit Bonus
              </div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 3 }}>
                Enable/disable karo is feature ko
              </div>
            </div>
            <div className="users-status-toggle" style={{ width: 150, flexShrink: 0 }}>
              <button type="button"
                className={`users-status-btn${enabled ? ' status-active' : ''}`}
                onClick={() => setEnabled(true)}>
                <i className="bi bi-circle-fill" style={{ fontSize: 9 }}></i> ON
              </button>
              <button type="button"
                className={`users-status-btn${!enabled ? ' status-inactive' : ''}`}
                onClick={() => setEnabled(false)}>
                <i className="bi bi-circle" style={{ fontSize: 9 }}></i> OFF
              </button>
            </div>
          </div>

          {/* Tiers */}
          {enabled && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>
                  <i className="bi bi-layers-fill" style={{ color: '#ffd700', marginRight: 8 }}></i>
                  Deposit Tiers
                </div>
                <button className="users-new-btn" style={{ padding: '6px 14px', fontSize: 12 }} onClick={addTier}>
                  <i className="bi bi-plus-lg"></i> Add Tier
                </button>
              </div>

              {tiers.length === 0 ? (
                <div style={{
                  textAlign: 'center', padding: '20px', background: '#ffffff05',
                  border: '1px dashed #ffffff15', borderRadius: 10, color: '#555', fontSize: 13,
                }}>
                  Koi tier nahi. "Add Tier" dabao.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {tiers.map((tier, i) => (
                    <div key={tier._id || tier._key || i} style={{
                      background: '#ffffff06', border: '1px solid #ffffff12',
                      borderRadius: 12, padding: '14px 16px',
                    }}>
                      {/* Tier header */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{
                          fontSize: 12, fontWeight: 700, color: '#ffd700',
                          background: '#ffd70015', border: '1px solid #ffd70030',
                          borderRadius: 20, padding: '2px 10px',
                        }}>
                          Tier {i + 1}
                        </span>
                        <button
                          onClick={() => removeTier(i)}
                          style={{
                            background: '#ff6b6b15', border: '1px solid #ff6b6b30',
                            color: '#ff6b6b', borderRadius: 6, padding: '4px 10px',
                            fontSize: 12, cursor: 'pointer',
                          }}
                        >
                          <i className="bi bi-trash-fill"></i> Remove
                        </button>
                      </div>

                      {/* Fields grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

                        {/* Min Deposit */}
                        <div>
                          <div className="users-field-label">
                            Min Deposit (PKR) <span style={{ color: '#ff6b6b' }}>*</span>
                          </div>
                          <div className="adm-field">
                            <i className="bi bi-chevron-double-left adm-field-icon" style={{ color: '#5bc8f5' }}></i>
                            <input className="adm-input" type="number" min="0" placeholder="e.g. 500"
                              value={tier.minDeposit}
                              onChange={e => updateTier(i, 'minDeposit', e.target.value)} />
                          </div>
                        </div>

                        {/* Max Deposit */}
                        <div>
                          <div className="users-field-label">
                            Max Deposit (PKR)
                            <span style={{ color: '#555', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                              (blank = unlimited)
                            </span>
                          </div>
                          <div className="adm-field">
                            <i className="bi bi-chevron-double-right adm-field-icon" style={{ color: '#5bc8f5' }}></i>
                            <input className="adm-input" type="number" min="0" placeholder="blank = ∞"
                              value={tier.maxDeposit}
                              onChange={e => updateTier(i, 'maxDeposit', e.target.value)} />
                          </div>
                        </div>

                        {/* Bonus Amount */}
                        <div>
                          <div className="users-field-label">
                            Actual Bonus (PKR) <span style={{ color: '#ff6b6b' }}>*</span>
                            <span style={{ color: '#ff6b6b', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                              wallet mein credit
                            </span>
                          </div>
                          <div className="adm-field">
                            <i className="bi bi-currency-rupee adm-field-icon" style={{ color: '#39ff14' }}></i>
                            <input className="adm-input" type="number" min="1" placeholder="e.g. 300"
                              value={tier.bonusAmount}
                              onChange={e => updateTier(i, 'bonusAmount', e.target.value)} />
                          </div>
                        </div>

                        {/* Show Min */}
                        <div style={{ gridColumn: '1 / 2' }}>
                          <div className="users-field-label">
                            Show Min (PKR)
                            <span style={{ color: '#555', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                              user ko dikhne wali range
                            </span>
                          </div>
                          <div className="adm-field">
                            <i className="bi bi-eye adm-field-icon" style={{ color: '#a78bfa' }}></i>
                            <input className="adm-input" type="number" min="0" placeholder="e.g. 200"
                              value={tier.showMin}
                              onChange={e => updateTier(i, 'showMin', e.target.value)} />
                          </div>
                        </div>

                        {/* Show Max */}
                        <div>
                          <div className="users-field-label">
                            Show Max (PKR)
                            <span style={{ color: '#555', textTransform: 'none', marginLeft: 4, fontSize: 10 }}>
                              user ko dikhne wali range
                            </span>
                          </div>
                          <div className="adm-field">
                            <i className="bi bi-eye adm-field-icon" style={{ color: '#a78bfa' }}></i>
                            <input className="adm-input" type="number" min="0" placeholder="e.g. 500"
                              value={tier.showMax}
                              onChange={e => updateTier(i, 'showMax', e.target.value)} />
                          </div>
                        </div>

                      </div>

                      {/* Live preview */}
                      {tier.minDeposit !== '' && tier.bonusAmount !== '' && (
                        <div style={{
                          marginTop: 10, fontSize: 12, color: '#888',
                          padding: '8px 12px', background: '#111', borderRadius: 8,
                          display: 'flex', gap: 16, flexWrap: 'wrap',
                        }}>
                          <span>
                            <i className="bi bi-funnel-fill" style={{ color: '#5bc8f5', marginRight: 4 }}></i>
                            Deposit range:{' '}
                            <b style={{ color: '#fff' }}>
                              PKR {Number(tier.minDeposit || 0).toLocaleString()}
                              {tier.maxDeposit !== '' ? ` – ${Number(tier.maxDeposit).toLocaleString()}` : ' aur upar'}
                            </b>
                          </span>
                          <span>
                            <i className="bi bi-currency-rupee" style={{ color: '#39ff14', marginRight: 4 }}></i>
                            Referrer ko milega:{' '}
                            <b style={{ color: '#39ff14' }}>PKR {Number(tier.bonusAmount || 0).toLocaleString()}</b>
                          </span>
                          {(tier.showMin !== '' || tier.showMax !== '') && (
                            <span>
                              <i className="bi bi-eye" style={{ color: '#a78bfa', marginRight: 4 }}></i>
                              User dekhega:{' '}
                              <b style={{ color: '#a78bfa' }}>
                                PKR {Number(tier.showMin || 0).toLocaleString()} – {Number(tier.showMax || 0).toLocaleString()}
                              </b>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Tiers guide */}
              {tiers.length > 0 && (
                <div style={{
                  marginTop: 16, padding: '10px 14px', background: '#ffd70010',
                  border: '1px solid #ffd70025', borderRadius: 8, fontSize: 12, color: '#888',
                }}>
                  <i className="bi bi-lightbulb-fill" style={{ color: '#ffd700', marginRight: 6 }}></i>
                  <b style={{ color: '#ffd700' }}>Tip:</b> Tiers ko alag alag deposit ranges mein rakhein.
                  Ek deposit pe sirf pehla matching tier trigger hota hai.
                  Blank max = unlimited upper bound.
                </div>
              )}
            </>
          )}

          {/* Save */}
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
