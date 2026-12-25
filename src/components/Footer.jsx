import toast from 'react-hot-toast'

import img18Plus    from '../assets/18+.jpg'
import imgWhatsApp  from '../assets/whatsapp.jpg'
import imgFacebook  from '../assets/facebook.jpg'
import imgTelegram  from '../assets/telegram.jpg'

const soon = () => toast.error('Under maintenance — coming soon!')

const casinoLinks  = ['Unclaimed', 'Rebate', 'VIP', 'Invite', 'Mission', 'Event']
const gamesLinks   = ['Hot', 'Blockchain', 'Slot', 'Cards', 'Fishing', 'Live', 'Sports', 'Demo']
const supportLinks = ['Online Support', 'Help Center', 'Reward Feedback']

export default function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <footer className="footer">
      <div className="footer-links">
        <div className="footer-col">
          <div className="footer-col-title">Casino</div>
          {casinoLinks.map(label => (
            <a key={label} onClick={soon}>{label}</a>
          ))}
        </div>

        <div className="footer-col">
          <div className="footer-col-title">Games</div>
          {gamesLinks.map(label => (
            <a key={label} onClick={soon}>{label}</a>
          ))}
        </div>

        <div className="footer-col">
          <div className="footer-col-title">Support</div>
          {supportLinks.map(label => (
            <a key={label} onClick={soon}>{label}</a>
          ))}
        </div>
      </div>

      <div className="footer-section">
        <div className="footer-section-title">License Compliance</div>
        <div className="footer-license">
          <img src={img18Plus} alt="18+ only" className="footer-license-img" />
        </div>
      </div>

      <div className="footer-section">
        <div className="footer-section-title">Contact us</div>
        <div className="footer-icons-row">
          <div className="footer-social-icon" onClick={soon} role="button" aria-label="WhatsApp">
            <img src={imgWhatsApp} alt="WhatsApp" />
          </div>
          <div className="footer-social-icon" onClick={soon} role="button" aria-label="Facebook">
            <img src={imgFacebook} alt="Facebook" />
          </div>
          <div className="footer-social-icon" onClick={soon} role="button" aria-label="Telegram">
            <img src={imgTelegram} alt="Telegram" />
          </div>
        </div>
      </div>

      <div className="footer-section">
        <div className="footer-section-title">Official Channel</div>
        <div className="footer-icons-row">
          <a onClick={soon} className="footer-channel-icon" role="button" aria-label="WhatsApp channel" title="WhatsApp">
            <i className="bi bi-whatsapp"></i>
          </a>
          <a onClick={soon} className="footer-channel-icon" role="button" aria-label="Facebook channel" title="Facebook">
            <i className="bi bi-facebook"></i>
          </a>
          <a onClick={soon} className="footer-channel-icon" role="button" aria-label="Telegram channel" title="Telegram">
            <i className="bi bi-telegram"></i>
          </a>
          <a onClick={soon} className="footer-channel-icon" role="button" aria-label="Twitter / X channel" title="X (Twitter)">
            <i className="bi bi-twitter-x"></i>
          </a>
        </div>
      </div>

      <div className="footer-about">
        <span>AS777 Group</span> is one of the most famous international online casino operators,
        offering a variety of exciting games such as live dealer games, slots, fishing, lottery,
        sports and more. We are authorized and regulated by the Government of Curacao.
      </div>

      <div className="footer-copyright">
        as777.art | @Copyright 2024 AS777
      </div>

      <button
        className="scroll-top-btn"
        onClick={scrollTop}
        aria-label="Scroll to top"
        title="Scroll to top"
      >
        <i className="bi bi-chevron-up" aria-hidden="true" />
      </button>
    </footer>
  )
}
