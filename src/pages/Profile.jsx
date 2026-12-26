import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const soon = (label) => toast.error(`"${label}" is under development. Coming soon!`)

export default function Profile({ onAuth }) {
  const navigate = useNavigate()

  return (
    <main className="profile-page">

      {/* ── Top Header ── */}
      <div className="pf-header">
        <button className="pf-back-btn" onClick={() => navigate(-1)} aria-label="Back">
          <i className="bi bi-chevron-left"></i>
        </button>

        <div className="pf-header-row">
          {/* Avatar */}
          <div className="pf-avatar">
            <i className="bi bi-person-fill"></i>
          </div>

          {/* Guest text + buttons */}
          <div className="pf-guest-info">
            <p className="pf-guest-text">
              Please first{' '}
              <span className="pf-text-link" onClick={() => navigate('/login')}>Login</span>
              {' '}Or{' '}
              <span className="pf-text-link" onClick={() => navigate('/register')}>Register</span>
            </p>
          </div>

          <div className="pf-auth-btns">
            <button className="btn-login"
              onClick={() => onAuth('login')}>
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i> Login
            </button>
            <button className="btn-register"
              onClick={() => onAuth('register')}>
              <i className="bi bi-person-plus-fill" aria-hidden="true"></i> Register
            </button>
          </div>

          {/* 20-999 badge top right */}
          <div className="pf-top-badge">
            <span className="online-badge">20-999</span>
          </div>
        </div>

        {/* Withdraw / Deposit */}
        <div className="pf-actions">
          <button className="pf-action-item" onClick={() => soon('Withdraw')}>
            <div className="pf-action-emoji">
              <i className="bi bi-box-arrow-up" style={{ fontSize: 28, color: '#fff' }}></i>
            </div>
            <span className="pf-action-label">Withdraw</span>
          </button>

          <div className="pf-actions-divider"></div>

          <button className="pf-action-item" onClick={() => soon('Deposit')}>
            <div className="pf-action-emoji" style={{ position: 'relative' }}>
              <i className="bi bi-wallet2" style={{ fontSize: 28, color: '#5bc8f5' }}></i>
              <span className="pf-deposit-badge">+5%</span>
            </div>
            <span className="pf-action-label">Deposit</span>
          </button>
        </div>
      </div>

      {/* ── Group 1 ── */}
      <div className="pf-group">
        <div className="pf-row" onClick={() => soon('My Records')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-camera-reels-fill pf-icon" style={{ color: '#e63946' }}></i>
            </div>
            <div className="pf-row-texts">
              <span className="pf-row-label">My Records</span>
              <span className="pf-row-sub">Details, records, reports, recover balance</span>
            </div>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Manage withdrawal')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-credit-card-2-front-fill pf-icon" style={{ color: '#e63946' }}></i>
            </div>
            <div className="pf-row-texts">
              <span className="pf-row-label">Manage withdrawal</span>
            </div>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>
      </div>

      {/* ── Group 2 ── */}
      <div className="pf-group" style={{ marginTop: 10 }}>

        <div className="pf-row" onClick={() => soon('Invite')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-person-plus-fill pf-icon"></i>
            </div>
            <span className="pf-row-label">Invite</span>
          </div>
          <div className="pf-row-right">
            <span className="pf-row-sub-right">Get Rs 600</span>
            <i className="bi bi-chevron-right pf-arrow"></i>
          </div>
        </div>

        <div className="pf-row" onClick={() => soon('Discover')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-compass-fill pf-icon"></i>
            </div>
            <span className="pf-row-label">Discover</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Profile')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-person-circle pf-icon"></i>
            </div>
            <span className="pf-row-label">Profile</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Security Center')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-shield-fill-check pf-icon"></i>
            </div>
            <span className="pf-row-label">Security Center</span>
          </div>
          <div className="pf-row-right">
            <span className="pf-gift-badge">
              <i className="bi bi-gift-fill" style={{ color: '#ffd700', fontSize: 14 }}></i>
              <span className="online-badge" style={{ fontSize: 9 }}>20-999</span>
            </span>
            <i className="bi bi-chevron-right pf-arrow"></i>
          </div>
        </div>

        <div className="pf-row" onClick={() => soon('Find us')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-search pf-icon"></i>
            </div>
            <span className="pf-row-label">Find us</span>
          </div>
          <div className="pf-row-right">
            <span className="pf-row-sub-right">Prevent it from opening</span>
            <i className="bi bi-chevron-right pf-arrow"></i>
          </div>
        </div>

        <div className="pf-row" onClick={() => soon('Language')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-globe2 pf-icon"></i>
            </div>
            <span className="pf-row-label">Language</span>
          </div>
          <div className="pf-row-right">
            <span className="pf-row-sub-right">English</span>
            <i className="bi bi-chevron-right pf-arrow"></i>
          </div>
        </div>

        <div className="pf-row" onClick={() => soon('FAQ')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-question-circle-fill pf-icon"></i>
            </div>
            <span className="pf-row-label">FAQ</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Reward Feedback')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-pencil-square pf-icon"></i>
            </div>
            <span className="pf-row-label">Reward Feedback</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Login device')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-tablet-fill pf-icon"></i>
            </div>
            <span className="pf-row-label">Login device</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

        <div className="pf-row" onClick={() => soon('Night mode')}>
          <div className="pf-row-left">
            <div className="pf-row-icon-wrap">
              <i className="bi bi-moon-stars-fill pf-icon"></i>
            </div>
            <span className="pf-row-label">Night mode</span>
          </div>
          <i className="bi bi-chevron-right pf-arrow"></i>
        </div>

      </div>
    </main>
  )
}
