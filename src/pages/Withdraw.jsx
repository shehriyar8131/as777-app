/**
 * Withdraw.jsx — Step 1: Set 6-digit withdrawal password
 * Shows ONLY if the user has NOT set a withdraw password yet.
 * On success → redirect to /User/WithdrawMain
 */
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const PIN_LENGTH = 6
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function Withdraw() {
  const navigate              = useNavigate()
  const { user, token, loading, refreshUser } = useAuth()

  const [checking, setChecking]   = useState(true)
  const [pin, setPin]             = useState(Array(PIN_LENGTH).fill(''))
  const [confirm, setConfirm]     = useState(Array(PIN_LENGTH).fill(''))
  const [showPin, setShowPin]     = useState(false)
  const [showCon, setShowCon]     = useState(false)
  const [busy, setBusy]           = useState(false)

  // Login-password modal state (backend needs current login password)
  const [loginModal, setLoginModal] = useState(false)
  const [loginPw, setLoginPw]       = useState('')
  const [pendingPin, setPendingPin] = useState('')
  const [modalBusy, setModalBusy]   = useState(false)

  const pinRefs = useRef([])
  const conRefs = useRef([])

  // ── on load: if user already has withdraw password → go straight to main page
  useEffect(() => {
    if (loading) return
    if (!user || !token) { navigate('/User/Login', { replace: true }); return }
    if (user.hasWithdrawPassword) {
      navigate('/User/WithdrawMain', { replace: true })
      return
    }
    setChecking(false)
    toast('Set a 6-digit withdrawal password to protect your funds!', { icon: '⚠️', duration: 3000 })
  }, [loading, user, token]) // eslint-disable-line

  // ── PIN box handlers
  const handleInput = (arr, setArr, refs, idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...arr]
    next[idx] = val.slice(-1)
    setArr(next)
    if (val && idx < PIN_LENGTH - 1) refs.current[idx + 1]?.focus()
  }
  const handleKeyDown = (arr, refs, idx, e) => {
    if (e.key === 'Backspace' && !arr[idx] && idx > 0) refs.current[idx - 1]?.focus()
  }

  // ── First attempt — will trigger login-password modal if backend asks
  const handleConfirm = () => {
    const pinVal = pin.join('')
    const conVal = confirm.join('')
    if (pinVal.length < PIN_LENGTH) { toast.error('Enter all 6 digits of your withdrawal password'); return }
    if (conVal.length < PIN_LENGTH) { toast.error('Confirm your withdrawal password'); return }
    if (pinVal !== conVal)          { toast.error('Passwords do not match'); return }
    setPendingPin(pinVal)
    setLoginModal(true)
  }

  // ── Final submit with login password
  const submitWithLoginPw = async () => {
    if (!loginPw) { toast.error('Enter your account login password'); return }
    setModalBusy(true)
    try {
      const res = await fetch(`${API}/api/users/withdraw-password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ password: loginPw, withdrawPassword: pendingPin }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Failed')
      toast.success('Withdrawal password set! ✓')
      await refreshUser?.()
      setLoginModal(false)
      navigate('/User/WithdrawMain', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Failed')
    } finally {
      setModalBusy(false)
    }
  }

  const renderBoxes = (arr, setArr, refs, show) => (
    <div className="wd-pin-row">
      {arr.map((v, i) => (
        <input
          key={i}
          ref={el => refs.current[i] = el}
          className="wd-pin-box"
          type={show ? 'text' : 'password'}
          inputMode="numeric"
          maxLength={1}
          value={v}
          onChange={e => handleInput(arr, setArr, refs, i, e.target.value)}
          onKeyDown={e => handleKeyDown(arr, refs, i, e)}
        />
      ))}
    </div>
  )

  if (checking || loading) {
    return (
      <main className="withdraw-page" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:300 }}>
        <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:32, color:'#39ff14' }}></i>
      </main>
    )
  }

  return (
    <main className="withdraw-page">

      {/* ── Top Bar */}
      <div className="wd-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left"></i>
        </button>
        <span className="wd-title">Withdrawal Password</span>
        <div style={{ width: 32 }} />
      </div>

      {/* ── Set PIN */}
      <div className="wd-section">
        <div className="wd-section-label">
          Set up Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowPin(s => !s)}>
            <i className={`bi bi-eye${showPin ? '' : '-slash'}`} />
          </button>
        </div>
        {renderBoxes(pin, setPin, pinRefs, showPin)}
      </div>

      {/* ── Confirm PIN */}
      <div className="wd-section">
        <div className="wd-section-label">
          Confirm Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowCon(s => !s)}>
            <i className={`bi bi-eye${showCon ? '' : '-slash'}`} />
          </button>
        </div>
        {renderBoxes(confirm, setConfirm, conRefs, showCon)}
      </div>

      {/* ── Warning */}
      <div className="wd-attention">
        <i className="bi bi-exclamation-circle-fill" style={{ color:'#e63946', flexShrink:0 }} />
        <span>
          Attention: The withdrawal password protects your funds. Keep it private to prevent financial loss.
        </span>
      </div>

      {/* ── Confirm button */}
      <button className="wd-confirm-btn" onClick={handleConfirm} disabled={busy}>
        {busy ? <><i className="bi bi-arrow-repeat adm-spin" /> Saving…</> : 'Confirm'}
      </button>

      {/* ── Login password modal */}
      {loginModal && (
        <div className="wd-modal-overlay" onClick={() => !modalBusy && setLoginModal(false)}>
          <div className="wd-modal" onClick={e => e.stopPropagation()}>
            <div className="wd-modal-title">
              <i className="bi bi-lock-fill" style={{ marginRight:8, color:'#39ff14' }} />
              Confirm Login Password
            </div>
            <div className="wd-modal-body">
              <p style={{ color:'#aaa', fontSize:13, marginBottom:16, lineHeight:1.6 }}>
                Enter your account login password to save the withdrawal PIN.
              </p>
              <div className="wd-login-field">
                <i className="bi bi-lock-fill" style={{ color:'#555' }} />
                <input
                  type="password"
                  className="wd-login-input"
                  placeholder="Login password"
                  value={loginPw}
                  onChange={e => setLoginPw(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitWithLoginPw()}
                  autoFocus
                />
              </div>
            </div>
            <div className="wd-modal-footer">
              <button className="wd-modal-cancel" onClick={() => setLoginModal(false)} disabled={modalBusy}>
                Cancel
              </button>
              <button
                className="wd-confirm-btn"
                style={{ flex:1, margin:0, padding:'12px 0' }}
                onClick={submitWithLoginPw}
                disabled={modalBusy}
              >
                {modalBusy ? <><i className="bi bi-arrow-repeat adm-spin" /> Saving…</> : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}
