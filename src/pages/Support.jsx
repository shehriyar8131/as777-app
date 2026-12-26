import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import imgWhatsApp from '../assets/whatsapp.jpg'
import imgFacebook from '../assets/facebook.jpg'
import imgTelegram from '../assets/telegram.jpg'
import { WHATSAPP_URL, FACEBOOK_URL, TELEGRAM_URL } from '../config'

const soon = () => toast.error('Under maintenance — coming soon!')

const tabs = ['Support', 'News', 'Notice', 'Marquee']

const contactBtns = [
  { img: null,        icon: 'bi-headset',  label: 'CustomerService', color: '#888',     href: null           },
  { img: imgWhatsApp, icon: null,          label: 'WhatsApp',                            href: WHATSAPP_URL   },
  { img: imgTelegram, icon: null,          label: 'Telegram',                            href: TELEGRAM_URL   },
  { img: imgFacebook, icon: null,          label: 'Facebook',                            href: FACEBOOK_URL   },
]

const channelTabs = [
  { img: null,        icon: 'bi-discord',  label: 'Other Support' },
  { img: imgFacebook, icon: null,          label: 'Facebook Support' },
  { img: imgTelegram, icon: null,          label: 'Telegram' },
]

// ── FAQ data per category ──
const faqData = {
  'All': [
    { q: 'How to download the APP?',         a: 'Visit as777.art on your mobile browser. Tap the "Download APK" button at the top. Allow installation from unknown sources in your phone settings, then install the downloaded file.' },
    { q: 'Is the APP available on iOS?',      a: 'Currently the AS777 app is available for Android devices. iOS users can access the full platform through Safari browser at as777.art and add it to the home screen.' },
    { q: 'How to deposit?',                   a: 'Login karein > Profile > Deposit par click karein. Payment method select karein (EasyPaisa, JazzCash, Bank Transfer). Amount enter karein aur confirm karein. Minimum deposit Rs300 hai.' },
    { q: 'Deposit nahi hua lekin paise kat gaye?', a: 'Ghabrayein nahi. Transaction ID ya screenshot save karein aur Customer Service ko WhatsApp karein. Hamari team 15 minute mein aapki help karegi.' },
    { q: 'How to withdraw funds?',            a: 'Login karein > Profile > Withdraw par click karein. Bank account ya EasyPaisa/JazzCash number enter karein. Amount enter karein aur OTP se confirm karein. Processing time 1-24 hours hai.' },
    { q: 'Minimum withdrawal amount kitna hai?', a: 'Minimum withdrawal: Rs500. Maximum per transaction: Rs200,000. Daily limit: Rs500,000.' },
  ],
  'Download APP': [
    { q: 'How to download the APP?',          a: 'Visit as777.art on your mobile browser. Tap the "Download APK" button at the top. Allow installation from unknown sources in your phone settings, then install the downloaded file.' },
    { q: 'Is the APP available on iOS?',      a: 'Currently the AS777 app is available for Android devices. iOS users can access the full platform through Safari browser at as777.art and add it to the home screen.' },
    { q: 'App install krne kay baad open nahi ho raha?', a: 'Settings > Security > Unknown Sources ko enable karein. Phir dobara install karein. Agar masla ho toh browser se directly as777.art visit karein.' },
    { q: 'App download reward kaise milega?', a: 'App download karne ke baad register karein aur pehli baar login karein. Rs789 reward automatically aapke wallet mein add ho jayega.' },
  ],
  'Deposit Problem': [
    { q: 'How to deposit?',                   a: 'Login karein > Profile > Deposit par click karein. Payment method select karein (EasyPaisa, JazzCash, Bank Transfer). Amount enter karein aur confirm karein. Minimum deposit Rs300 hai.' },
    { q: 'Deposit nahi hua lekin paise kat gaye?', a: 'Ghabrayein nahi. Transaction ID ya screenshot save karein aur Customer Service ko WhatsApp karein. Hamari team 15 minute mein aapki help karegi.' },
    { q: 'Minimum aur maximum deposit kitna hai?', a: 'Minimum deposit: Rs300. Maximum deposit: Rs500,000 per transaction. Daily limit: Rs1,000,000.' },
    { q: 'Deposit bonus kaise milta hai?',    a: 'Har deposit par 15% bonus automatically credit hota hai. Welcome bonus first deposit par Rs1000 tak milta hai.' },
    { q: 'Konse payment methods available hain?', a: 'EasyPaisa, JazzCash, Bank Transfer (HBL, MCB, UBL, Meezan), aur Crypto (USDT TRC20) available hain.' },
  ],
  'Withdraw': [
    { q: 'How to withdraw funds?',            a: 'Login karein > Profile > Withdraw par click karein. Bank account ya EasyPaisa/JazzCash number enter karein. Amount enter karein aur OTP se confirm karein. Processing time 1-24 hours hai.' },
    { q: 'Minimum withdrawal amount kitna hai?', a: 'Minimum withdrawal: Rs500. Maximum per transaction: Rs200,000. Daily limit: Rs500,000.' },
    { q: 'Withdrawal pending kyun hai?',      a: 'Withdrawal verification mein 1-6 hours lagte hain. Peak hours mein 24 hours tak lag sakte hain. Agar zyada time ho toh Customer Service se contact karein.' },
    { q: 'Withdrawal reject kyun hua?',       a: 'Common reasons: Incomplete KYC verification, bank details mismatch, wagering requirement poori nahi hui, ya suspicious activity. Customer Service se details lein.' },
    { q: 'Manage withdrawal kaise karein?',   a: 'Profile > Manage Withdrawal mein aap apne saved bank accounts aur withdrawal history dekh sakte hain. Naya account add karne ke liye CNIC verification zaroori hai.' },
  ],
}

function FaqItem({ item, index }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="faq-item">
      <div
        className={`faq-question${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setOpen(o => !o)}
        aria-expanded={open}
      >
        <span>{index + 1}. {item.q}</span>
        <i className={`bi bi-chevron-${open ? 'up' : 'right'} faq-chevron`}></i>
      </div>
      {open && (
        <div className="faq-answer">
          <p>{item.a}</p>
        </div>
      )}
    </div>
  )
}

export default function Support() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab]       = useState('Support')
  const [activeChannel, setActiveChannel] = useState('Other Support')
  const [activeHelp, setActiveHelp]     = useState('All')
  const [search, setSearch]             = useState('')

  const currentFaqs = faqData[activeHelp] || []
  const filteredFaqs = currentFaqs.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase()) ||
    f.a.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="support-page">

      {/* ── Header ── */}
      <div className="support-header">
        <button className="pf-back-btn" onClick={() => navigate(-1)} aria-label="Back">
          <i className="bi bi-chevron-left"></i>
        </button>
        <h1 className="support-title">Message Center</h1>
      </div>

      {/* ── Tabs ── */}
      <div className="support-tabs">
        {tabs.map(t => (
          <button
            key={t}
            className={`support-tab${activeTab === t ? ' active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
            {t === 'News' && <span className="support-tab-badge">1</span>}
          </button>
        ))}
      </div>

      {/* ── 24/7 Customer Service ── */}
      <div className="support-card">
        <div className="support-card-title">24/7 Customer Service</div>
        <p className="support-card-desc">
          Chat with the professional customer service online to solve your problems.
        </p>

        <div className="support-contact-grid">
          {contactBtns.map((btn, i) => (
            btn.href
              ? <a key={i} href={btn.href} target="_blank" rel="noopener noreferrer" className="support-contact-btn">
                  {btn.img
                    ? <img src={btn.img} alt={btn.label} className="support-contact-img" />
                    : <i className={`bi ${btn.icon}`} style={{ fontSize: 20, color: btn.color || '#39ff14' }}></i>
                  }
                  <span>{btn.label}</span>
                </a>
              : <button key={i} className="support-contact-btn" onClick={soon}>
                  {btn.img
                    ? <img src={btn.img} alt={btn.label} className="support-contact-img" />
                    : <i className={`bi ${btn.icon}`} style={{ fontSize: 20, color: btn.color || '#39ff14' }}></i>
                  }
                  <span>{btn.label}</span>
                </button>
          ))}
        </div>

        <div className="support-channel-tabs">
          {channelTabs.map((ct, i) => (
            <button
              key={i}
              className={`support-channel-tab${activeChannel === ct.label ? ' active' : ''}`}
              onClick={() => setActiveChannel(ct.label)}
            >
              {ct.img
                ? <img src={ct.img} alt={ct.label} className="support-channel-img" />
                : <i className={`bi ${ct.icon}`} style={{ fontSize: 14, color: '#7289da' }}></i>
              }
              <span>{ct.label}</span>
            </button>
          ))}
        </div>

        <div className="support-channel-detail">
          <img src={imgWhatsApp} alt="WhatsApp" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
          <div className="support-channel-info">
            <div className="support-channel-name">Nickname: <strong>WhatsApp</strong></div>
            <div className="support-channel-sub">AS777.art | Official Channel</div>
            <div className="support-channel-time">Online time: 00:00 - 23:59</div>
          </div>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="support-contact-now-btn">Contact<br />Now</a>
        </div>
      </div>

      {/* ── Help Center ── */}
      <div className="support-card" style={{ marginTop: 10 }}>
        <div className="support-help-header">
          <span className="support-card-title">Help Center</span>
          <div className="support-search-wrap">
            <input
              type="text"
              placeholder="Enter your question"
              className="support-search-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <i className="bi bi-search support-search-icon"></i>
          </div>
        </div>

        {/* Help category tabs */}
        <div className="support-help-tags">
          {Object.keys(faqData).map(tag => (
            <button
              key={tag}
              className={`support-help-tag${activeHelp === tag ? ' active' : ''}`}
              onClick={() => { setActiveHelp(tag); setSearch('') }}
            >
              {tag === 'All'              && <i className="bi bi-grid-fill"    style={{ marginRight: 4 }}></i>}
              {tag === 'Download APP'     && <i className="bi bi-android2"     style={{ marginRight: 4 }}></i>}
              {tag === 'Deposit Problem'  && <i className="bi bi-wallet2"      style={{ marginRight: 4 }}></i>}
              {tag === 'Withdraw'         && <i className="bi bi-box-arrow-up" style={{ marginRight: 4 }}></i>}
              {tag}
            </button>
          ))}
        </div>

        {/* FAQ accordion */}
        <div className="support-faq-list">
          {filteredFaqs.length === 0
            ? <p style={{ color: '#555', fontSize: 13, padding: '12px 4px' }}>No results found.</p>
            : filteredFaqs.map((faq, i) => (
                <FaqItem key={`${activeHelp}-${i}`} item={faq} index={i} />
              ))
          }
        </div>
      </div>

    </main>
  )
}
