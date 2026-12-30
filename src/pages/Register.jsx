import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function PasswordStrength({ password }) {
  const strength = !password ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4
    : 3
  const colors = ['#333', '#e63946', '#ffa500', '#ffd700', '#39ff14']
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return (
    <div className="auth-strength">
      <span className="auth-strength-label">Strength</span>
      <div className="auth-strength-bars">
        {[1,2,3,4].map(i => (
          <div key={i} className="auth-strength-bar"
            style={{ background: i <= strength ? colors[strength] : '#333' }} />
        ))}
      </div>
      {strength > 0 && <span style={{ fontSize:11, color:colors[strength] }}>{labels[strength]}</span>}
    </div>
  )
}

export default function Register() {
  const navigate     = useNavigate()
  const location     = useLocation()
  const { login }    = useAuth()

  // idType: 'username' | 'phone'
  const [idType,       setIdType]       = useState('username')
  const [idValue,      setIdValue]      = useState('')
  const [password,     setPassword]     = useState('')
  const [confirm,      setConfirm]      = useState('')
  const [showPass,     setShowPass]     = useState(false)
  const [showConf,     setShowConf]     = useState(false)
  const [agreed,       setAgreed]       = useState(false)
  const [busy,         setBusy]         = useState(false)
  const [refCode,      setRefCode]      = useState('')
  const [refFromUrl,   setRefFromUrl]   = useState(false) // true = came from invite link

  // Read ?ref= from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const ref    = params.get('ref') || params.get('referral') || ''
    if (ref) {
      setRefCode(ref.toUpperCase().trim())
      setRefFromUrl(true)
    }
  }, []) // eslint-disable-line

  const submit = async e => {
    e.preventDefault()

    if (!idValue.trim())          { toast.error(idType === 'username' ? 'Username required' : 'WhatsApp number required'); return }
    if (idType === 'phone' && !/^[0-9]{10,15}$/.test(idValue.trim())) {
      toast.error('Phone must be 10-15 digits'); return
    }
    if (!password)                { toast.error('Password required'); return }
    if (password.length < 6)      { toast.error('Password must be at least 6 characters'); return }
    if (password !== confirm)     { toast.error('Passwords do not match'); return }
    if (!agreed)                  { toast.error('Please agree to the User Agreement'); return }

    const body = { password }
    if (idType === 'username') body.username = idValue.trim()
    else                       body.phone    = idValue.trim()
    if (refCode.trim())            body.referralCode = refCode.trim().toUpperCase()

    setBusy(true)
    try {
      const res  = await fetch(`${API}/api/auth/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      const data = await res.json()

      if (!data.success) { toast.error(data.message || 'Registration failed'); return }

      // Auto-login
      const identifier = idType === 'username' ? idValue.trim() : (data.user?.username || idValue.trim())
      await login(identifier, password)

      if (data.signupBonusPending) {
        toast('🎁 You have a Sign Up Bonus waiting! Go to Promo → Mission to claim it.', {
          duration: 6000,
          icon: '🎁',
          style: { background:'#0d0d0d', color:'#fff', border:'1px solid #39ff1440' },
        })
      }

      toast.success('Account created! Welcome 🎉')
      navigate('/', { replace: true })

    } catch {
      toast.error('Cannot connect to server')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-full-page">

      <button className="auth-back-btn" onClick={() => navigate(-1)} aria-label="Back">
        <i className="bi bi-chevron-left"></i>
      </button>

      <div className="auth-logo-wrap">
        <img src={logo} alt="AS777" className="auth-full-logo" />
      </div>

      <div className="auth-promo-strip">
        <i className="bi bi-airplane-fill" style={{ color:'#e63946', fontSize:22 }}></i>
        <div className="auth-promo-text">
          <span>Invite friends and earn <b style={{ color:'#39ff14' }}>Rs600</b> bonus</span>
          <span>Download app now get <b style={{ color:'#39ff14' }}>Rs999</b> bonus</span>
        </div>
        <i className="bi bi-trophy-fill" style={{ color:'#ffd700', fontSize:22 }}></i>
      </div>

      <div className="auth-tabs">
        <button className="auth-tab active">Register</button>
        <button className="auth-tab" onClick={() => navigate('/User/Login')}>Login</button>
      </div>

      <form onSubmit={submit} noValidate className="auth-form" autoComplete="off">

        {/* Toggle: Username or WhatsApp */}
        <div className="auth-id-toggle">
          <button
            type="button"
            className={`auth-id-btn${idType === 'username' ? ' active' : ''}`}
            onClick={() => { setIdType('username'); setIdValue('') }}
          >
            <i className="bi bi-person-fill"></i> Username
          </button>
          <button
            type="button"
            className={`auth-id-btn${idType === 'phone' ? ' active' : ''}`}
            onClick={() => { setIdType('phone'); setIdValue('') }}
          >
            <i className="bi bi-whatsapp" style={{ color: idType==='phone'?'#25d366':'inherit' }}></i> WhatsApp
          </button>
        </div>

        {/* ID field */}
        <div className="auth-input-row" style={{ marginTop:12 }}>
          <div className="auth-prefix-icon">
            {idType === 'username'
              ? <i className="bi bi-person-fill" style={{ color:'#888' }}></i>
              : <i className="bi bi-whatsapp" style={{ color:'#25d366' }}></i>
            }
          </div>
          <input
            type={idType === 'phone' ? 'tel' : 'text'}
            className="auth-input"
            placeholder={idType === 'username' ? 'Enter username (min 3 chars)' : 'e.g. 03001234567'}
            value={idValue}
            onChange={e => setIdValue(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        {/* Password */}
        <div className="auth-pass-label-row">
          <span className="auth-pass-opt active">
            <i className="bi bi-lock-fill"></i> Password registration
          </span>
        </div>

        <div className="auth-input-row">
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color:'#888' }}></i>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            className="auth-input"
            placeholder="Enter password (min 6)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <button type="button" className="auth-eye-btn" onClick={() => setShowPass(s=>!s)}>
            <i className={`bi ${showPass ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        <PasswordStrength password={password} />

        {/* Confirm */}
        <div className="auth-input-row" style={{ marginTop:10 }}>
          <div className="auth-prefix-icon">
            <i className="bi bi-lock-fill" style={{ color:'#888' }}></i>
          </div>
          <input
            type={showConf ? 'text' : 'password'}
            className="auth-input"
            placeholder="Confirm password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
          <button type="button" className="auth-eye-btn" onClick={() => setShowConf(s=>!s)}>
            <i className={`bi ${showConf ? 'bi-eye' : 'bi-eye-slash'}`}></i>
          </button>
        </div>

        {/* Referral Code */}
        <div className="auth-input-row" style={{ marginTop:10 }}>
          <div className="auth-prefix-icon">
            <i className="bi bi-ticket-perforated-fill" style={{ color: refFromUrl ? '#39ff14' : '#888' }}></i>
          </div>
          <input
            type="text"
            className="auth-input"
            placeholder="Referral code (optional)"
            value={refCode}
            onChange={e => !refFromUrl && setRefCode(e.target.value.toUpperCase())}
            readOnly={refFromUrl}
            style={refFromUrl ? {
              color: '#39ff14',
              letterSpacing: '2px',
              fontWeight: 700,
              cursor: 'not-allowed',
              background: '#0a1a0a',
            } : {}}
            autoComplete="off"
          />
          {refFromUrl && (
            <div className="auth-prefix-icon" style={{ marginLeft:0, marginRight:4 }}>
              <i className="bi bi-check-circle-fill" style={{ color:'#39ff14', fontSize:16 }}></i>
            </div>
          )}
        </div>
        {refFromUrl && (
          <p style={{ fontSize:11, color:'#39ff14', marginTop:4, marginLeft:4, display:'flex', alignItems:'center', gap:5 }}>
            <i className="bi bi-info-circle"></i>
            Referral code applied from invite link
          </p>
        )}

        {/* Agreement */}
        <label className="auth-remember" style={{ marginTop:14, alignItems:'flex-start', gap:10 }}>
          <div
            className={`auth-check${agreed ? ' checked' : ''}`}
            onClick={() => setAgreed(a=>!a)}
            role="checkbox"
            aria-checked={agreed}
            tabIndex={0}
            onKeyDown={e => e.key==='Enter' && setAgreed(a=>!a)}
            style={{ flexShrink:0, marginTop:2 }}
          >
            {agreed && <i className="bi bi-check-lg"></i>}
          </div>
          <span style={{ fontSize:13, color:'#aaa', lineHeight:1.5 }}>
            I am over 18 years old and have read and agreed to{' '}
            <b style={{ color:'#fff', cursor:'pointer' }}
              onClick={e => { e.stopPropagation(); toast('Under development!') }}>
              User Agreement
            </b>
          </span>
        </label>

        {/* Submit */}
        <div style={{ position:'relative', marginTop:14 }}>
          <span className="online-badge" style={{ position:'absolute', top:-12, right:10, fontSize:10, zIndex:2 }}>
            20-999
          </span>
          <button type="submit" className="auth-submit-btn" disabled={busy}>
            {busy
              ? <><i className="bi bi-arrow-repeat adm-spin"></i> Registering…</>
              : 'Register'
            }
          </button>
        </div>

        <div className="auth-links-row">
          <span onClick={() => toast('Under development!')}>Customer Service</span>
        </div>

      </form>
    </main>
  )
}
