import { APK_URL, WHATSAPP_URL } from '../config'

const promos = [
  { icon: 'bi-android2',       label: 'Download APK\nRs500',  color: '#39ff14', href: APK_URL,      download: true  },
  { icon: 'bi-currency-rupee', label: 'App Reward\nRs789',    color: '#39ff14', href: WHATSAPP_URL, download: false },
  { icon: 'bi-gift-fill',      label: 'Daily Bonus\nPKR 999', color: '#39ff14', href: WHATSAPP_URL, download: false },
]

export default function PromoIconsRow() {
  return (
    <div className="promo-icons-row" role="list" aria-label="Promotions">
      {promos.map((p, i) => (
        <a
          key={i}
          href={p.href}
          className="promo-icon-item"
          aria-label={p.label.replace('\n', ' ')}
          {...(p.download ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}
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
