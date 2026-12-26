import { WHATSAPP_URL } from '../config'
import useInstallPrompt from '../hooks/useInstallPrompt'
import toast from 'react-hot-toast'

export default function PromoIconsRow() {
  const { prompt, triggerInstall } = useInstallPrompt()

  const handleApk = async (e) => {
    e.preventDefault()
    if (prompt) {
      await triggerInstall()
    } else {
      toast('To install: tap Share → Add to Home Screen', { icon: '📲', duration: 4000 })
    }
  }

  const promos = [
    { icon: 'bi-android2',       label: 'Download APK\nRs500',  color: '#39ff14', onClick: handleApk,  href: '#'            },
    { icon: 'bi-currency-rupee', label: 'App Reward\nRs789',    color: '#39ff14', onClick: null,       href: WHATSAPP_URL   },
    { icon: 'bi-gift-fill',      label: 'Daily Bonus\nPKR 999', color: '#39ff14', onClick: null,       href: WHATSAPP_URL   },
  ]

  return (
    <div className="promo-icons-row" role="list" aria-label="Promotions">
      {promos.map((p, i) => (
        <a
          key={i}
          href={p.href}
          className="promo-icon-item"
          aria-label={p.label.replace('\n', ' ')}
          onClick={p.onClick || undefined}
          target={p.onClick ? undefined : '_blank'}
          rel={p.onClick ? undefined : 'noopener noreferrer'}
        >
          <div className="promo-icon-circle" style={{ borderColor: p.color }}>
            <i className={`bi ${p.icon}`} style={{ color: p.color, fontSize: 22 }}></i>
          </div>
          <span className="promo-icon-label">
            {p.label.split('\n').map((line, j) => (
              <span key={j} style={{ display: 'block' }}>{line}</span>
            ))}
          </span>
        </a>
      ))}
    </div>
  )
}
