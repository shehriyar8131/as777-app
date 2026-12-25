import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import imgWhatsApp from '../assets/whatsapp.jpg'
import imgFacebook from '../assets/facebook.jpg'
import imgTelegram from '../assets/telegram.jpg'

const soon = () => toast.error('Under maintenance — coming soon!')

const tabs = ['Support', 'News', 'Notice', 'Marquee']

const contactBtns = [
  { img: null,        icon: 'bi-headset',  label: 'CustomerService', color: '#888' },
  { img: imgWhatsApp, icon: null,          label: 'WhatsApp' },
  { img: imgTelegram, icon: null,          label: 'Telegram' },
  { img: imgFacebook, icon: null,          label: 'Facebook' },
]

const channelTabs = [
  { img: null,        icon: 'bi-discord',  label: 'Other Support' },
  { img: imgFacebook, icon: null,          label: 'Facebook Support' },
  { img: imgTelegram, icon: null,          label: 'Telegram' },
]

const helpTags = ['Download APP', 'Deposit Problem', 'Withdraw']

const faqs = [
  'How to download the APP?',
  'How to deposit?',
  'How to withdraw funds?',
  'How to invite friends?',
  'What is the minimum deposit?',
]

export default function Support() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Support')
  const [activeChannel, setActiveChannel] = useState('Other Support')
  const [activeHelp, setActiveHelp] = useState('Download APP')
  const [search, setSearch] = useState('')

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

        {/* Contact Buttons */}
        <div className="support-contact-grid">
          {contactBtns.map((btn, i) => (
            <button key={i} className="support-contact-btn" onClick={soon}>
              {btn.img
                ? <img src={btn.img} alt={btn.label} className="support-contact-img" />
                : <i className={`bi ${btn.icon}`} style={{ fontSize: 20, color: btn.color || '#39ff14' }}></i>
              }
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Channel sub-tabs */}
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

        {/* Channel detail row */}
        <div className="support-channel-detail">
          <div className="support-channel-icon">
            <img src={imgWhatsApp} alt="WhatsApp" style={{ width: 40, height: 40, borderRadius: '50%' }} />
          </div>
          <div className="support-channel-info">
            <div className="support-channel-name">
              Nickname: <strong>WhatsApp</strong>
            </div>
            <div className="support-channel-sub">AS777.art | Official Channel</div>
            <div className="support-channel-time">Online time: 00:00 - 23:59</div>
          </div>
          <button className="support-contact-now-btn" onClick={soon}>
            Contact<br />Now
          </button>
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

        {/* Help tags */}
        <div className="support-help-tags">
          {helpTags.map(tag => (
            <button
              key={tag}
              className={`support-help-tag${activeHelp === tag ? ' active' : ''}`}
              onClick={() => setActiveHelp(tag)}
            >
              {tag === 'Download APP' && <i className="bi bi-android2" style={{ marginRight: 4 }}></i>}
              {tag === 'Deposit Problem' && <i className="bi bi-wallet2" style={{ marginRight: 4 }}></i>}
              {tag === 'Withdraw' && <i className="bi bi-box-arrow-up" style={{ marginRight: 4 }}></i>}
              {tag}
            </button>
          ))}
        </div>

        {/* FAQ list */}
        <div className="support-faq-list">
          {faqs
            .filter(f => f.toLowerCase().includes(search.toLowerCase()))
            .map((faq, i) => (
              <div key={i} className="support-faq-item" onClick={soon}>
                <span>{i + 1}. {faq}</span>
                <i className="bi bi-chevron-right" style={{ color: '#555', fontSize: 13 }}></i>
              </div>
            ))}
        </div>
      </div>

    </main>
  )
}
