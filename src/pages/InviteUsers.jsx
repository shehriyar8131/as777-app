import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const APP_URL = window.location.origin

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
  })

export default function InviteUsers() {
  const navigate            = useNavigate()
  const { user, authFetch } = useAuth()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  const referralCode = user?.referralCode || ''
  const inviteLink   = `${APP_URL}/User/Register?ref=${referralCode}`

  useEffect(() => {
    if (!user) return
    authFetch('/api/users/referrals')
      .then(r => r.json())
      .then(d => { if (d.success) setData(d) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user]) // eslint-disable-line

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
