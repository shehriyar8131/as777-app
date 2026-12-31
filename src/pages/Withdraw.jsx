/**
 * Withdraw.jsx — Set 6-digit withdrawal password
 * If PIN already set → go to WithdrawMain immediately
 * On success → save flag to localStorage + navigate to WithdrawMain
 */
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const PIN_LENGTH = 6
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// localStorage key to remember PIN is set (avoids relying on context timing)
const pinFlagKey = (userId) => `wd_pin_set_${userId}`

export default function Withdraw() {
  const navigate = useNavigate()
  const { user, token, loading } = useAuth()

  const [checking, setChecking] = useState(true)
  const [pin,      setPin]      = useState(Array(PIN_LENGTH).fill(''))
  const [confirm,  setConfirm]  = useState(Array(PIN_LENGTH).fill(''))
  const [showPin,  setShowPin]  = useState(false)
  const [showCon,  setShowCon]  = useState(false)
  const [busy,     setBusy]     = useState(false)

  const pinRefs    = useRef([])
  const conRefs    = useRef([])
  const ranOnce    = useRef(false)

  useEffect(() => {
    if (loading) return
    if (ranOnce.current) return
    ranOnce.current = true

    if (!user || !token) {
      navigate('/User/Login', { replace: true })
      return
    }

    // Check localStorage flag first (fast, no flicker)
    const userId = user.id || user._id
    if (localStorage.getItem(pinFlagKey(userId)) === '1') {
      navigate('/User/WithdrawMain', { replace: true })
      return
    }

    // Also check server flag (covers case where user set PIN elsewhere)
    if (user.hasWithdrawPassword) {
      localStorage.setItem(pinFlagKey(userId), '1')
      navigate('/User/WithdrawMain', { replace: true })
      return
    }

    setChecking(false)
    toast('Set a 6-digit withdrawal password to protect your funds!', {
      icon: '⚠️', duration: 3000,
    })
  }, [loading]) // eslint-disable-line

  const handleInput = (arr, setArr, refs, idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...arr]; next[idx] = val.slice(-1); setArr(next)
    if (val && idx < PIN_LENGTH - 1) refs.current[idx + 1]?.focus()
  }
  const handleKeyDown = (arr, refs, idx, e) => {
    if (e.key === 'Backspace' && !arr[idx] && idx > 0) refs.current[idx - 1]?.focus()
  }

  const handleConfirm = async () => {
    const pinVal = pin.join('')
    const conVal = confirm.join('')
    if (pinVal.length < PIN_LENGTH) { toast.error('Enter all 6 digits'); return }
    if (conVal.length < PIN_LENGTH) { toast.error('Confirm your withdrawal password'); return }
    if (pinVal !== conVal)          { toast.error('Passwords do not match'); return }

    setBusy(true)
    try {
      const res = await fetch(`${API}/api/users/withdraw-password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ withdrawPassword: pinVal }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Failed')

      // Save flag to localStorage so WithdrawMain won't bounce back
      const userId = user.id || user._id
      localStorage.setItem(pinFlagKey(userId), '1')

      toast.success('Withdrawal password set! ✓')
      navigate('/User/WithdrawMain', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Something went wrong')
      setBusy(false)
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

  if (loading || checking) {
    return (
      <main className="withdraw-page" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:300 }}>
        <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:32, color:'#39ff14' }}></i>
      </main>
    )
  }

  return (
    <main className="withdraw-page">

      <div className="wd-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left"></i>
        </button>
        <span className="wd-title">Withdrawal Password</span>
        <div style={{ width: 32 }} />
      </div>

      <div className="wd-section">
        <div className="wd-section-label">
          Set up Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowPin(s => !s)}>
            <i className={`bi bi-eye${showPin ? '' : '-slash'}`}></i>
          </button>
        </div>
        {renderBoxes(pin, setPin, pinRefs, showPin)}
      </div>

      <div className="wd-section">
        <div className="wd-section-label">
          Confirm Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowCon(s => !s)}>
            <i className={`bi bi-eye${showCon ? '' : '-slash'}`}></i>
          </button>
        </div>
        {renderBoxes(confirm, setConfirm, conRefs, showCon)}
      </div>

      <div className="wd-attention">
        <i className="bi bi-exclamation-circle-fill" style={{ color:'#e63946', flexShrink:0 }}></i>
        <span>
          Attention: The withdrawal password protects your funds. Keep it private to prevent financial loss.
        </span>
      </div>

      <button className="wd-confirm-btn" onClick={handleConfirm} disabled={busy}>
        {busy ? <><i className="bi bi-arrow-repeat adm-spin"></i> Saving…</> : 'Confirm'}
      </button>

    </main>
  )
}
