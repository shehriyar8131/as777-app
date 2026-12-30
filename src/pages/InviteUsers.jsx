import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const APP_URL = window.location.origin
const API     = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
  })

export default function InviteUsers() {
  const navigate            = useNavigate()
  const { user, authFetch, token, refreshBalance, refreshUnclaimed } = useAuth()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  // Referral bonuses state
  const [refBonuses,   setRefBonuses]   = useState([])
  const [bonusLoading, setBonusLoading] = useState(true)
  const [claiming,     setClaiming]     = useState(null)

  const referralCode = user?.referralCode || ''
  const inviteLink   = `${APP_URL}/User/Register?ref=${referralCode}`

  // Load referred users
  useEffect(() => {
    if (!user) return
    authFetch('/api/users/referrals')
      .then(r => r.json())
      .then(d => { if (d.success) setData(d) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user]) // eslint-disable-line

  // Load referral bonuses
  useEffect(() => {
    if (!token) { setBonusLoading(false); return }
    setBonusLoading(true)
    fetch(`${API}/api/referral-bonuses/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setRefBonuses(d.claims || []))
      .catch(() => setRefBonuses([]))
      .finally(() => setBonusLoading(false))
  }, [token]) // eslint-disable-line

  const claimBonus = async (rc) => {
    setClaiming(rc._id)
    try {
      const res = await fetch(`${API}/api/referral-bonuses/${rc._id}/claim`, {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      })
      const d = await res.json()
      if (!d.success) throw new Error(d.message)
      toast.success(d.message || 'Referral bonus claimed! 🎉')
      refreshBalance()
      // refresh local list + global unclaimed badge
      setRefBonuses(prev => prev.map(b => b._id === rc._id ? { ...b, status: 'claimed', claimedAt: new Date() } : b))
      refreshUnclaimed()
    } catch (err) { toast.error(err.message || 'Claim failed') }
    finally { setClaiming(null) }
  }

  const refUnclaimed = refBonuses.filter(r => r.status === 'unclaimed')
  const refClaimed   = refBonuses.filter(r => r.status === 'claimed')

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink)
      .then(() => toast.success('Invite link copied!'))
      .catch(() => toast.error('Copy failed'))
  }

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({ title: 'Join AS777', text: 'Join AS777! Use my referral link:', url: inviteLink }).catch(() => {})
    } else {
      copyLink()
    }
  }

  if (!user) {
    return (
      <main className="invite-page">
        <div className="invite-locked">
          <i className="bi bi-lock-fill" style={{ fontSize: 48, color: '#39ff14' }}></i>
          <p>Please login to view your invite link</p>
          <button className="invite-btn-primary" onClick={() => navigate('/User/Login')}>
            <i className="bi bi-box-arrow-in-right"></i> Login
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="invite-page">

      {/* Header */}
      <div className="invite-header">
        <button className="invite-back" onClick={() => navigate(-1)} aria-label="Back">
          <i className="bi bi-chevron-left"></i>
        </button>
        <h1 className="invite-title">
          <i className="bi bi-share-fill" style={{ color: '#39ff14', marginRight: 8 }}></i>
          Invite Friends
        </h1>
      </div>

      {/* Hero banner */}
      <div className="invite-hero">
        <div className="invite-hero-icon">
          <i className="bi bi-people-fill"></i>
        </div>
        <h2 className="invite-hero-title">Invite &amp; Earn</h2>
        <p className="invite-hero-sub">
          Earn <span className="invite-highlight">Rs 600</span> for every friend you invite who joins AS777
        </p>
      </div>

      {/* Stats row — 2 cards */}
      <div className="invite-stats-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="invite-stat-card">
          <i className="bi bi-person-plus-fill invite-stat-icon" style={{ color: '#39ff14' }}></i>
          <span className="invite-stat-num">
            {loading ? '—' : (data?.directCount ?? 0)}
          </span>
          <span className="invite-stat-label">Direct Invited</span>
        </div>
        <div className="invite-stat-card">
          <i className="bi bi-diagram-3-fill invite-stat-icon" style={{ color: '#a78bfa' }}></i>
          <span className="invite-stat-num">
            {loading ? '—' : (data?.totalDownline ?? 0)}
          </span>
          <span className="invite-stat-label">Total Downline</span>
        </div>
      </div>

      {/* Referral code */}
      <div className="invite-section">
        <p className="invite-section-label">
          <i className="bi bi-ticket-perforated-fill" style={{ color: '#39ff14' }}></i>
          Your Referral Code
        </p>
        <div className="invite-code-box">
          <span className="invite-code-text">{referralCode || '—'}</span>
          <button
            className="invite-copy-code-btn"
            onClick={() => {
              navigator.clipboard.writeText(referralCode)
                .then(() => toast.success('Code copied!'))
                .catch(() => toast.error('Copy failed'))
            }}
          >
            <i className="bi bi-copy"></i> Copy
          </button>
        </div>
      </div>

      {/* Invite link */}
      <div className="invite-section">
        <p className="invite-section-label">
          <i className="bi bi-link-45deg" style={{ color: '#39ff14' }}></i>
          Your Invite Link
        </p>
        <div className="invite-link-box">
          <span className="invite-link-text">{inviteLink}</span>
        </div>
        <div className="invite-action-row">
          <button className="invite-btn-primary" onClick={copyLink}>
            <i className="bi bi-clipboard-fill"></i> Copy Link
          </button>
          <button className="invite-btn-secondary" onClick={shareLink}>
            <i className="bi bi-share-fill"></i> Share
          </button>
        </div>
      </div>

      {/* Directly invited users list */}
      <div className="invite-section">
        <p className="invite-section-label">
          <i className="bi bi-people-fill" style={{ color: '#39ff14' }}></i>
          Users You Invited
          {data?.directCount > 0 && (
            <span style={{
              marginLeft: 8, background: '#39ff1420', color: '#39ff14',
              border: '1px solid #39ff1440', borderRadius: 20,
              fontSize: 11, padding: '1px 8px', fontWeight: 700,
            }}>
              {data.directCount}
            </span>
          )}
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#555' }}>
            <i className="bi bi-arrow-repeat" style={{ fontSize: 22, animation: 'spin 1s linear infinite' }}></i>
          </div>
        ) : !data?.referrals?.length ? (
          <div style={{
            textAlign: 'center', padding: '24px 16px',
            background: '#ffffff08', borderRadius: 12,
            border: '1px solid #ffffff10', color: '#555',
          }}>
            <i className="bi bi-inbox" style={{ fontSize: 28, display: 'block', marginBottom: 8 }}></i>
            No users invited yet. Share your link to get started!
          </div>
        ) : (
          <div className="invite-referrals-list">
            {data.referrals.map((u, i) => (
              <div key={u._id || i} className="invite-referral-item">
                <div className="invite-referral-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>
                <div className="invite-referral-info">
                  <span className="invite-referral-name">{u.username}</span>
                  <span className="invite-referral-date">Joined {fmtDate(u.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className={`invite-referral-badge ${u.isActive ? 'badge-active' : 'badge-inactive'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {u.referralCount > 0 && (
                    <span style={{ fontSize: 11, color: '#a78bfa' }}>
                      <i className="bi bi-diagram-3-fill"></i> {u.referralCount} referred
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Referral Bonuses */}
      {(refUnclaimed.length > 0 || refClaimed.length > 0 || bonusLoading) && (
        <div className="invite-section">
          <p className="invite-section-label">
            <i className="bi bi-gift-fill" style={{ color: '#a78bfa' }}></i>
            Referral Bonuses
            {refUnclaimed.length > 0 && (
              <span style={{
                marginLeft: 8, background: '#a78bfa20', color: '#a78bfa',
                border: '1px solid #a78bfa40', borderRadius: 20,
                fontSize: 11, padding: '1px 8px', fontWeight: 700,
              }}>
                {refUnclaimed.length} unclaimed
              </span>
            )}
          </p>

          {bonusLoading ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#555' }}>
              <i className="bi bi-arrow-repeat" style={{ fontSize: 22, animation: 'spin 1s linear infinite' }}></i>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

              {/* Unclaimed bonuses */}
              {refUnclaimed.map(rc => {
                const isInvite = rc.bonusType === 'invite'
                const color    = isInvite ? '#39ff14' : '#a78bfa'
                const gradient = isInvite
                  ? 'linear-gradient(135deg,#39ff14,#22c55e)'
                  : 'linear-gradient(135deg,#a78bfa,#6d28d9)'
                return (
                  <div key={rc._id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: `${color}08`, border: `1px solid ${color}30`,
                    borderRadius: 12, padding: '12px 14px',
                  }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
                      background: `${color}20`, border: `1px solid ${color}40`,
                      color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18,
                    }}>
                      <i className={`bi ${isInvite ? 'bi-person-check-fill' : 'bi-person-plus-fill'}`}></i>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color }}>
                        {isInvite ? 'Invite Bonus' : 'Referral Deposit Bonus'}
                      </div>
                      <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                        <i className="bi bi-person-fill" style={{ marginRight: 4 }}></i>
                        {rc.referredUser?.username || 'Friend'}
                        {isInvite ? ' ne register kiya' : ' ne deposit kiya'}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color, marginTop: 3 }}>
                        {rc.showMin > 0 || rc.showMax > 0
                          ? `PKR ${rc.showMin.toLocaleString()} – ${rc.showMax.toLocaleString()}`
                          : `PKR ${rc.bonusAmount.toLocaleString()}`}
                      </div>
                      {!isInvite && rc.depositAmount > 0 && (
                        <div style={{ fontSize: 11, color: '#666', marginTop: 1 }}>
                          Deposit amount: PKR {rc.depositAmount.toLocaleString()}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => claimBonus(rc)}
                      disabled={claiming === rc._id}
                      style={{
                        background: gradient,
                        color: isInvite ? '#000' : '#fff',
                        border: 'none', borderRadius: 8,
                        padding: '8px 16px', fontWeight: 700, fontSize: 13,
                        cursor: claiming === rc._id ? 'not-allowed' : 'pointer',
                        opacity: claiming === rc._id ? 0.7 : 1, flexShrink: 0,
                      }}
                    >
                      {claiming === rc._id
                        ? <i className="bi bi-arrow-repeat adm-spin"></i>
                        : 'Claim'}
                    </button>
                  </div>
                )
              })}

              {/* Claimed bonuses */}
              {refClaimed.map(rc => (
                <div key={rc._id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: '#ffffff05', border: '1px solid #ffffff0f',
                  borderRadius: 12, padding: '12px 14px', opacity: 0.6,
                }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
                    background: '#a78bfa15', border: '1px solid #a78bfa30',
                    color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18,
                  }}>
                    <i className="bi bi-check-lg"></i>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#888' }}>
                      Referral Bonus — {rc.referredUser?.username || 'Friend'}
                    </div>
                    <div style={{ fontSize: 13, color: '#555', marginTop: 2 }}>
                      PKR {rc.bonusAmount.toLocaleString()} — Claimed ✓
                    </div>
                  </div>
                  <button disabled style={{
                    background: '#2a2a2a', color: '#555', border: '1px solid #333',
                    borderRadius: 8, padding: '8px 16px', fontWeight: 700, fontSize: 13, flexShrink: 0,
                  }}>✓</button>
                </div>
              ))}

            </div>
          )}
        </div>
      )}

      {/* How it works */}
      <div className="invite-section invite-how">
        <p className="invite-section-label">
          <i className="bi bi-info-circle-fill" style={{ color: '#39ff14' }}></i>
          How It Works
        </p>
        <div className="invite-steps">
          <div className="invite-step">
            <div className="invite-step-num">1</div>
            <div className="invite-step-text">
              <b>Share your link</b>
              <span>Send your invite link to friends via WhatsApp, SMS or social media</span>
            </div>
          </div>
          <div className="invite-step">
            <div className="invite-step-num">2</div>
            <div className="invite-step-text">
              <b>Friend registers</b>
              <span>Your friend signs up using your referral link or code</span>
            </div>
          </div>
          <div className="invite-step">
            <div className="invite-step-num">3</div>
            <div className="invite-step-text">
              <b>You earn Rs 600</b>
              <span>Bonus is credited to your account once your friend makes their first deposit</span>
            </div>
          </div>
        </div>
      </div>

    </main>
  )
}
