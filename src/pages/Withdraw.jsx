import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const PIN_LENGTH = 6

export default function Withdraw() {
  const navigate = useNavigate()
  const [pin, setPin]         = useState(Array(PIN_LENGTH).fill(''))
  const [confirm, setConfirm] = useState(Array(PIN_LENGTH).fill(''))
  const [showPin, setShowPin] = useState(false)
  const [showCon, setShowCon] = useState(false)
  const pinRefs = useRef([])
  const conRefs = useRef([])

  useEffect(() => {
    toast('For the safety of your funds, you need to set a withdrawal password first!', {
      icon: '⚠️',
      duration: 3000,
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid #ffa50060', fontSize: '12px' }
    })
  }, [])

  const handleInput = (arr, setArr, refs, idx, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...arr]
    next[idx] = val.slice(-1)
    setArr(next)
    if (val && idx < PIN_LENGTH - 1) refs.current[idx + 1]?.focus()
  }

  const handleKeyDown = (arr, setArr, refs, idx, e) => {
    if (e.key === 'Backspace' && !arr[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }

  const handleConfirm = () => {
    const pinVal = pin.join('')
    const conVal = confirm.join('')

    if (pinVal.length < PIN_LENGTH) {
      toast('Please set up a 6-digit withdrawal password!', {
        icon: '⚠️',
        duration: 2000,
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid #ff444440' }
      })
      return
    }
    if (conVal.length < PIN_LENGTH) {
      toast('Please confirm your withdrawal password!', {
        icon: '⚠️',
        duration: 2000,
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid #ff444440' }
      })
      return
    }
    if (pinVal !== conVal) {
      toast('Passwords do not match!', {
        icon: '❌',
        duration: 2000,
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid #ff444440' }
      })
      return
    }
    toast('Under maintenance. Please contact support!', {
      icon: '🔧',
      duration: 2000,
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid #39ff1440' }
    })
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
          onKeyDown={e => handleKeyDown(arr, setArr, refs, i, e)}
        />
      ))}
    </div>
  )

  return (
    <main className="withdraw-page">

      {/* Top Bar */}
      <div className="wd-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left"></i>
        </button>
        <span className="wd-title">Withdrawal Password</span>
        <div style={{ width: 32 }}></div>
      </div>

      {/* Safety notice top */}
      <div className="wd-safety-notice">
        <i className="bi bi-shield-fill-check"></i>
        For the safety of your funds, you need to set a withdrawal password first!
      </div>

      {/* Set up PIN */}
      <div className="wd-section">
        <div className="wd-section-label">
          Set up Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowPin(s => !s)}>
            <i className={`bi bi-eye${showPin ? '' : '-slash'}`}></i>
          </button>
        </div>
        {renderBoxes(pin, setPin, pinRefs, showPin)}
      </div>

      {/* Confirm PIN */}
      <div className="wd-section">
        <div className="wd-section-label">
          Confirm new Withdrawal Password
          <button className="wd-eye-btn" onClick={() => setShowCon(s => !s)}>
            <i className={`bi bi-eye${showCon ? '' : '-slash'}`}></i>
          </button>
        </div>
        {renderBoxes(confirm, setConfirm, conRefs, showCon)}
      </div>

      {/* Attention warning */}
      <div className="wd-attention">
        <i className="bi bi-exclamation-circle-fill" style={{ color: '#e63946', flexShrink: 0 }}></i>
        <span>
          Attention: The withdrawal password protects your funds and is extremely important.
          Keep it to yourself to prevent any financial loss
        </span>
      </div>

      {/* Info box */}
      <div className="wd-info-box">
        <i className="bi bi-exclamation-circle-fill" style={{ color: '#ffa500', flexShrink: 0, fontSize: 18 }}></i>
        <span>For the safety of your funds, you need to set a withdrawal password first!</span>
      </div>

      {/* Confirm Button */}
      <button className="wd-confirm-btn" onClick={handleConfirm}>
        Confirm
      </button>

    </main>
  )
}
