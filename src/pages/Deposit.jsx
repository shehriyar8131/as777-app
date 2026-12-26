import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { WHATSAPP_URL } from '../config'

const PAYMENT_METHODS = [
  { id: 'nowallet',  label: 'No Wallet',  icon: '🟦', badge: '+3%', hot: false },
  { id: 'jazzcash',  label: 'JazzCash',   icon: '🟡', badge: null,  hot: false },
  { id: 'easypaisa', label: 'Easypaisa',  icon: '🟢', badge: null,  hot: false },
  { id: 'bank',      label: 'BANK',       icon: '🟠', badge: null,  hot: false },
]

const SUB_METHODS = [
  { id: 'nw-qr',  label: 'NoWallet - QR...',  range: 'Rs100~500,000', hot: true  },
  { id: 'nw-bal', label: 'NoWallet - Bal...',  range: 'Rs100~500,000', hot: true  },
  { id: 'nw-bal2',label: 'NoWallet - Bal...',  range: 'Rs100~500,000', hot: true  },
]

const QUICK_AMOUNTS = [
  { val: 150,    bonus: '+24.50'    },
  { val: 500,    bonus: '+55.00'    },
  { val: 1000,   bonus: '+110.00'   },
  { val: 3000,   bonus: '+240.00'   },
  { val: 10000,  bonus: '+1,000.00' },
  { val: 30000,  bonus: '+2,100.00' },
  { val: 50000,  bonus: '+4,500.00' },
  { val: 100000, bonus: '+8,499.00' },
]

const TABS = ['Online deposit', 'Crypto']

export default function Deposit() {
  const navigate = useNavigate()
  const [tab, setTab]           = useState('Online deposit')
  const [method, setMethod]     = useState('nowallet')
  const [subMethod, setSubMethod] = useState('nw-qr')
  const [amount, setAmount]     = useState('')
  const [promoOpen, setPromoOpen] = useState(false)
  const [timer, setTimer]       = useState(2 * 60 * 60 + 9 * 60 + 7) // 02:14:09 like screenshot

  // countdown timer
  useEffect(() => {
    const t = setInterval(() => setTimer(s => s > 0 ? s - 1 : 0), 1000)
    return () => clearInterval(t)
  }, [])

  const fmtTimer = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, '0')
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
    const sc = String(s % 60).padStart(2, '0')
    return `${h}:${m}:${sc}`
  }

  const handleDeposit = () => {
    if (!amount || isNaN(amount) || Number(amount) < 100) {
      toast.error('Minimum deposit amount is Rs 100')
      return
    }
    window.open(WHATSAPP_URL, '_blank')
  }

  const selectedQuick = QUICK_AMOUNTS.find(q => String(q.val) === String(amount))

  return (
    <main className="deposit-page">

      {/* ── Top Bar ── */}
      <div className="dep-topbar">
        <button className="dep-back-btn" onClick={() => navigate(-1)} aria-label="Back">
          <i className="bi bi-chevron-left"></i>
        </button>
        <span className="dep-title">Deposit</span>
        <div className="dep-topbar-icons">
          <i className="bi bi-headset"></i>
          <i className="bi bi-clock-history"></i>
        </div>
      </div>

      {/* ── Balance row ── */}
      <div className="dep-balance-row">
        <span className="dep-balance-label">Balance</span>
        <i className="bi bi-whatsapp" style={{ color: '#25d366', fontSize: 14 }}></i>
        <span className="dep-balance-val">0.00</span>
        <button className="dep-refresh-btn" onClick={() => toast('Balance refreshed', { icon: '🔄' })}>
          <i className="bi bi-arrow-clockwise"></i>
        </button>
      </div>

      {/* ── Tab row ── */}
      <div className="dep-tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`dep-tab${tab === t ? ' active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'Online deposit' && <i className="bi bi-phone-fill" style={{ marginRight: 5 }}></i>}
            {t === 'Crypto' && <span className="dep-crypto-icon">₿</span>}
            {t}
            {t === 'Online deposit' && <span className="dep-tab-badge">+3%</span>}
            {t === 'Crypto' && <span className="dep-tab-badge dep-tab-badge--gold">+5%</span>}
          </button>
        ))}
      </div>

      {tab === 'Online deposit' && (
        <>
          {/* ── Payment Method ── */}
          <div className="dep-section-label">Payment method</div>
          <div className="dep-methods-grid">
            {PAYMENT_METHODS.map(m => (
              <button
                key={m.id}
                className={`dep-method-btn${method === m.id ? ' active' : ''}`}
                onClick={() => setMethod(m.id)}
              >
                {m.badge && <span className="dep-method-badge">{m.badge}</span>}
                <span className="dep-method-icon">{m.icon}</span>
                <span className="dep-method-label">{m.label}</span>
              </button>
            ))}
          </div>

          {/* ── Sub Methods ── */}
          <div className="dep-sub-methods">
            {SUB_METHODS.map(s => (
              <button
                key={s.id}
                className={`dep-sub-btn${subMethod === s.id ? ' active' : ''}`}
                onClick={() => setSubMethod(s.id)}
              >
                {s.hot && <span className="dep-hot-badge">HOT</span>}
                <div className="dep-sub-label">{s.label}</div>
                <div className="dep-sub-range">{s.range}</div>
              </button>
            ))}
          </div>

          {/* ── Deposit Amount ── */}
          <div className="dep-section-label">Deposit amount</div>
          <div className="dep-marquee-box">
            <i className="bi bi-gift-fill" style={{ color: '#39ff14', marginRight: 6 }}></i>
            <span className="dep-marquee-text">Earn double points and a chance to win 77,777.77</span>
          </div>

          <div className="dep-input-wrap">
            <span className="dep-input-prefix">Rs</span>
            <input
              type="number"
              className="dep-amount-input"
              placeholder="Min 100~Max 500,000"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </div>

          {/* ── Quick Amounts ── */}
          <div className="dep-quick-grid">
            {QUICK_AMOUNTS.map(q => (
              <button
                key={q.val}
                className={`dep-quick-btn${selectedQuick?.val === q.val ? ' active' : ''}`}
                onClick={() => setAmount(String(q.val))}
              >
                <div className="dep-quick-val">{q.val.toLocaleString()}</div>
                <div className="dep-quick-bonus">{q.bonus}</div>
              </button>
            ))}
          </div>

          {/* ── Deposit Promotion ── */}
          <div className="dep-promo-row">
            <button className="dep-promo-toggle" onClick={() => setPromoOpen(o => !o)}>
              <i className="bi bi-gift-fill" style={{ color: '#39ff14' }}></i>
              <span>Deposit promotion</span>
            </button>
            <div className="dep-promo-timer">
              <i className="bi bi-lightning-fill" style={{ color: '#39ff14', fontSize: 11 }}></i>
              <span className="dep-timer-val">{fmtTimer(timer)}</span>
            </div>
          </div>

          {/* ── Event notice ── */}
          <div className="dep-event-row" onClick={() => setPromoOpen(o => !o)}>
            <i className="bi bi-circle-fill" style={{ color: '#ffa500', fontSize: 8 }}></i>
            <span>Enter deposit amount to participate in the event</span>
            <i className={`bi bi-chevron-${promoOpen ? 'up' : 'down'}`}></i>
          </div>

          {/* ── Deposit Now Button ── */}
          <button
            className={`dep-now-btn${amount && Number(amount) >= 100 ? ' active' : ''}`}
            onClick={handleDeposit}
          >
            Deposit Now
          </button>
        </>
      )}

      {tab === 'Crypto' && (
        <div className="dep-crypto-empty">
          <i className="bi bi-currency-bitcoin dep-crypto-icon-big"></i>
          <p>Crypto deposit coming soon</p>
          <span>Contact support for crypto payments</span>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="dep-support-btn">
            <i className="bi bi-whatsapp"></i> WhatsApp Support
          </a>
        </div>
      )}

    </main>
  )
}
