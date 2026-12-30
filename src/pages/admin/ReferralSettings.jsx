import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'

const EMPTY_TIER = { minDeposit: '', maxDeposit: '', bonusAmount: '', showMin: '', showMax: '' }

/* ── small reusable field ── */
function Field({ label, sub, iconCls, iconColor, value, onChange, placeholder, type = 'number' }) {
  return (
    <div>
      <div className="users-field-label">
        {label}
        {sub && <span style={{ color: '#555', textTransform: 'none', marginLeft: 5, fontSize: 10 }}>{sub}</span>}
      </div>
      <div className="adm-field">
        <i className={`${iconCls} adm-field-icon`} style={{ color: iconColor }}></i>
        <input className="adm-input" type={type} min="0" placeholder={placeholder}
          value={value} onChange={e => onChange(e.target.value)} />
      </div>
    </div>
  )
}

/* ── section header card ── */
function SectionHead({ icon, iconColor, title, sub, enabled, onToggle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
      <div>
        <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>
          <i className={`bi ${icon}`} style={{ color: iconColor, marginRight: 8 }}></i>{title}
        </div>
        {sub && <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{sub}</div>}
      </div>
      <div className="users-status-toggle" style={{ width: 140, flexShrink: 0 }}>
        <button type="button" className={`users-status-btn${enabled ? ' status-active' : ''}`} onClick={() => onToggle(true)}>
          <i className="bi bi-circle-fill" style={{ fontSize: 9 }}></i> ON
        </button>
        <button type="button" className={`users-status-btn${!enabled ? ' status-inactive' : ''}`} onClick={() => onToggle(false)}>
          <i className="bi bi-circle" style={{ fontSize: 9 }}></i> OFF
        </button>
      </div>
    </div>
  )
}

/* ── divider ── */
const Divider = () => <div style={{ height: 1, background: '#ffffff08', margin: '28px 0' }} />

export default function ReferralSettings() {
  const { authFetch } = useOutletContext()
  const [busy,   setBusy]   = useState(true)
  const [saving, setSaving] = useState(false)

  /* ── Join bonus (from SiteSettings) ── */
  const [joinEnabled, setJoinEnabled] = useState(false)
  const [joinAmount,  setJoinAmount]  = useState('')
  const [joinShowMin, setJoinShowMin] = useState('')
  const [joinShowMax, setJoinShowMax] = useState('')

  /* ── Deposit tiers (from ReferralBonusSettings) ── */
  const [depEnabled, setDepEnabled] = useState(false)
  const [tiers,      setTiers]      = useState([])

  /* ── load both ── */
  useEffect(() => {
    Promise.all([
      authFetch('/api/admin/settings').then(r => r.json()),
      authFetch('/api/admin/referral-bonus-settings').then(r => r.json()),
    ]).then(([s, r]) => {
      if (s.success) {
        const cfg = s.settings
        setJoinEnabled(cfg.inviteBonusEnabled ?? false)
        setJoinAmount(String(cfg.inviteBonusAmount  ?? ''))
        setJoinShowMin(String(cfg.inviteBonusShowMin ?? ''))
        setJoinShowMax(String(cfg.inviteBonusShowMax ?? ''))
      }
      if (r.success) {
        setDepEnabled(r.settings.enabled ?? false)
        setTiers(r.settings.tiers.map(t => ({
          _id:         t._id,
          minDeposit:  String(t.minDeposit ?? ''),
          maxDeposit:  t.maxDeposit != null ? String(t.maxDeposit) : '',
          bonusAmount: String(t.bonusAmount ?? ''),
          showMin:     String(t.showMin ?? ''),
          showMax:     String(t.showMax ?? ''),
        })))
      }
    }).catch(() => toast.error('Load failed'))
      .finally(() => setBusy(false))
  }, []) // eslint-disable-line

  /* ── tier helpers ── */
  const addTier    = () => setTiers(t => [...t, { ...EMPTY_TIER, _key: Date.now() }])
  const removeTier = i  => setTiers(t => t.filter((_, idx) => idx !== i))
  const setTier    = (i, f, v) => setTiers(t => t.map((x, idx) => idx === i ? { ...x, [f]: v } : x))

  /* ── save both ── */
  const save = async () => {
    /* validate tiers */
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i]
      if (!t.minDeposit || !t.bonusAmount) { toast.error(`Tier ${i + 1}: Min Deposit aur Bonus required`); return }
      if (Number(t.bonusAmount) < 1) { toast.error(`Tier ${i + 1}: Bonus kam az kam 1 hona chahiye`); return }
      if (t.maxDeposit !== '' && Number(t.maxDeposit) <= Number(t.minDeposit)) {
        toast.error(`Tier ${i + 1}: Max Deposit, Min se zyada hona chahiye`); return
      }
    }

    setSaving(true)
    try {
      const [r1, r2] = await Promise.all([
        authFetch('/api/admin/settings', {
          method: 'PATCH',
          body: JSON.stringify({
            inviteBonusEnabled: joinEnabled,
            inviteBonusAmount:  Number(joinAmount)  || 0,
            inviteBonusShowMin: Number(joinShowMin) || 0,
            inviteBonusShowMax: Number(joinShowMax) || 0,
          }),
        }).then(r => r.json()),
        authFetch('/api/admin/referral-bonus-settings', {
          method: 'PATCH',
          body: JSON.stringify({
            enabled: depEnabled,
            tiers: tiers.map(t => ({
              minDeposit:  Number(t.minDeposit)  || 0,
              maxDeposit:  t.maxDeposit !== '' ? Number(t.maxDeposit) : null,
              bonusAmount: Number(t.bonusAmount) || 0,
              showMin:     Number(t.showMin)     || 0,
              showMax:     Number(t.showMax)     || 0,
            })),
          }),
        }).then(r => r.json()),
      ])
      if (!r1.success) throw new Error(r1.message)
      if (!r2.success) throw new Error(r2.message)
      toast.success('Referral settings saved ✓')
    } catch (err) { toast.error(err.message || 'Save failed') }
    finally { setSaving(false) }
  }

  /* ── render ── */
  if (busy) return (
    <div className="users-root">
      <div className="adm-loading"><i className="bi bi-arrow-repeat adm-spin"></i></div>
    </div>
  )

  return (
    <div className="users-root">
      <div className="adm-page-header">
        <h1 className="adm-page-title">
          <i className="bi bi-people-fill" style={{ color: '#39ff14' }}></i>
          Referral Settings
        </h1>
      </div>

      <div className="adm-card" style={{ maxWidth: 700 }}>

        {/* ════ SECTION 1: JOIN BONUS ════ */}
        <SectionHead
          icon="bi-person-plus-fill" iconColor="#39ff14"
          title="Join Bonus"
          sub="Jab koi banda invite link se register kare to referrer ko milne wala bonus"
          enabled={joinEnabled}
          onToggle={setJoinEnabled}
        />

        {joinEnabled && (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Field label="Actual Bonus (PKR)" sub="wallet mein credit" iconCls="bi bi-currency-rupee" iconColor="#39ff14"
                placeholder="e.g. 600" value={joinAmount} onChange={setJoinAmount} />
              <Field label="Show Min (PKR)" sub="user ko dikhega" iconCls="bi bi-eye" iconColor="#5bc8f5"
                placeholder="e.g. 300" value={joinShowMin} onChange={setJoinShowMin} />
              <Field label="Show Max (PKR)" sub="user ko dikhega" iconCls="bi bi-eye" iconColor="#5bc8f5"
                placeholder="e.g. 999" value={joinShowMax} onChange={setJoinShowMax} />
            </div>

            {/* preview */}
            {joinAmount && (
              <div style={{ marginTop: 10, padding: '8px 12px', background: '#111', borderRadius: 8, fontSize: 12, color: '#888', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span><i className="bi bi-eye" style={{ color: '#5bc8f5', marginRight: 4 }}></i>
                  User dekhega: <b style={{ color: '#fff' }}>PKR {Number(joinShowMin || 0).toLocaleString()} – {Number(joinShowMax || 0).toLocaleString()}</b>
                </span>
                <span><i className="bi bi-currency-rupee" style={{ color: '#39ff14', marginRight: 4 }}></i>
                  Actually milega: <b style={{ color: '#39ff14' }}>PKR {Number(joinAmount || 0).toLocaleString()}</b>
                </span>
              </div>
            )}
          </div>
        )}

        <Divider />

        {/* ════ SECTION 2: DEPOSIT BONUS TIERS ════ */}
        <SectionHead
          icon="bi-layers-fill" iconColor="#ffd700"
          title="Deposit Bonus Tiers"
          sub="Friend ne deposit kiya to referrer ko milne wala bonus — deposit amount ke mutabiq"
          enabled={depEnabled}
          onToggle={setDepEnabled}
        />

        {depEnabled && (
          <div style={{ marginTop: 18 }}>

            {/* info */}
            <div style={{ padding: '10px 14px', background: '#ffd70010', border: '1px solid #ffd70025', borderRadius: 8, fontSize: 12, color: '#888', marginBottom: 14 }}>
              <i className="bi bi-lightbulb-fill" style={{ color: '#ffd700', marginRight: 6 }}></i>
              <b style={{ color: '#ffd700' }}>Kaise kaam karta hai:</b> Friend jitna deposit kare, us range ka tier match hota hai aur referrer ko us tier ka bonus milta hai.
              Sirf pehla matching tier trigger hota hai. Max Deposit blank = unlimited.
            </div>

            {/* tiers list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {tiers.map((tier, i) => (
                <div key={tier._id || tier._key || i} style={{ background: '#ffffff06', border: '1px solid #ffffff12', borderRadius: 12, padding: '14px 16px' }}>

                  {/* tier header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#ffd700', background: '#ffd70015', border: '1px solid #ffd70030', borderRadius: 20, padding: '2px 10px' }}>
                      Tier {i + 1}
                    </span>
                    <button onClick={() => removeTier(i)}
                      style={{ background: '#ff6b6b15', border: '1px solid #ff6b6b30', color: '#ff6b6b', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
                      <i className="bi bi-trash-fill"></i> Remove
                    </button>
                  </div>

                  {/* fields */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    <Field label="Min Deposit (PKR)" sub="*" iconCls="bi bi-chevron-double-left" iconColor="#5bc8f5"
                      placeholder="e.g. 500" value={tier.minDeposit} onChange={v => setTier(i, 'minDeposit', v)} />
                    <Field label="Max Deposit (PKR)" sub="blank = ∞" iconCls="bi bi-chevron-double-right" iconColor="#5bc8f5"
                      placeholder="blank = unlimited" value={tier.maxDeposit} onChange={v => setTier(i, 'maxDeposit', v)} />
                    <Field label="Actual Bonus (PKR)" sub="*wallet credit" iconCls="bi bi-currency-rupee" iconColor="#39ff14"
                      placeholder="e.g. 300" value={tier.bonusAmount} onChange={v => setTier(i, 'bonusAmount', v)} />
                    <Field label="Show Min (PKR)" sub="display" iconCls="bi bi-eye" iconColor="#a78bfa"
                      placeholder="e.g. 200" value={tier.showMin} onChange={v => setTier(i, 'showMin', v)} />
                    <Field label="Show Max (PKR)" sub="display" iconCls="bi bi-eye" iconColor="#a78bfa"
                      placeholder="e.g. 500" value={tier.showMax} onChange={v => setTier(i, 'showMax', v)} />
                  </div>

                  {/* preview */}
                  {tier.minDeposit && tier.bonusAmount && (
                    <div style={{ marginTop: 10, padding: '7px 12px', background: '#111', borderRadius: 8, fontSize: 11, color: '#888', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                      <span><i className="bi bi-funnel-fill" style={{ color: '#5bc8f5', marginRight: 4 }}></i>
                        Friend deposit:{' '}
                        <b style={{ color: '#fff' }}>PKR {Number(tier.minDeposit).toLocaleString()}{tier.maxDeposit ? ` – ${Number(tier.maxDeposit).toLocaleString()}` : '+'}</b>
                      </span>
                      <span><i className="bi bi-arrow-right" style={{ color: '#39ff14', marginRight: 4 }}></i>
                        Referrer ko: <b style={{ color: '#39ff14' }}>PKR {Number(tier.bonusAmount).toLocaleString()}</b>
                      </span>
                      {(tier.showMin || tier.showMax) && (
                        <span><i className="bi bi-eye" style={{ color: '#a78bfa', marginRight: 4 }}></i>
                          Dikhega: <b style={{ color: '#a78bfa' }}>PKR {Number(tier.showMin || 0).toLocaleString()} – {Number(tier.showMax || 0).toLocaleString()}</b>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button className="users-new-btn" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }} onClick={addTier}>
              <i className="bi bi-plus-lg"></i> Add Tier
            </button>
          </div>
        )}

        <Divider />

        {/* ════ Save ════ */}
        <button className="adm-submit-btn" onClick={save} disabled={saving}>
          {saving
            ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</>
            : <><i className="bi bi-check-lg"></i> Save All Settings</>}
        </button>

      </div>
    </div>
  )
}
