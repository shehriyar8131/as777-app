import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const APP_URL = window.location.origin

export default function InviteUsers() {
  const navigate          = useNavigate()
  const { user, authFetch } = useAuth()
  const [stats, setStats]  = useState(null)
  const [loadingStats, setLoadingStats] = useState(true)

  const referralCode = user?.referralCode || ''
  const inviteLink   = `${APP_URL}/User/Register?ref=${referralCode}`

  // Fetch referral stats
  useEffect(() => {
    if (!user) return
    authFetch('/api/users/referral-stats')
      .then(r => r.json())
      .then(d => { if (d.success) setStats(d) })
      .catch(() => {})
      .finally(() => setLoadingStats(false))
  }, [user]) // eslint-disable-line

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink)
      .then(() => toast.success('Invite link copied!'))
      .catch(() => toast.error('Copy failed'))
  }

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join AS777',
        text: `Join AS777 and get a bonus! Use my referral link:`,
        url:  inviteLink,
      }).catch(() => {})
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

      {/* Stats row */}
      <div className="invite-stats-row">
        <div className="invite-stat-card">
          <i className="bi bi-person-check-fill invite-stat-icon" style={{ color: '#39ff14' }}></i>
          <span className="invite-stat-num">
            {loadingStats ? '—' : (stats?.totalInvited ?? user?.referralCount ?? 0)}
          </span>
          <span className="invite-stat-label">Total Invited</span>
        </div>
        <div className="invite-stat-card">
          <i className="bi bi-cash-coin invite-stat-icon" style={{ color: '#ffd700' }}></i>
          <span className="invite-stat-num">
            {loadingStats ? '—' : `Rs ${stats?.totalEarned ?? 0}`}
          </span>
          <span className="invite-stat-label">Total Earned</span>
        </div>
        <div className="invite-stat-card">
          <i className="bi bi-hourglass-split invite-stat-icon" style={{ color: '#5bc8f5' }}></i>
          <span className="invite-stat-num">
            {loadingStats ? '—' : (stats?.pendingInvited ?? 0)}
          </span>
          <span className="invite-stat-label">Pending</span>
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

        {/* Action buttons */}
        <div className="invite-action-row">
          <button className="invite-btn-primary" onClick={copyLink}>
            <i className="bi bi-clipboard-fill"></i> Copy Link
          </button>
          <button className="invite-btn-secondary" onClick={shareLink}>
            <i className="bi bi-share-fill"></i> Share
          </button>
        </div>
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
