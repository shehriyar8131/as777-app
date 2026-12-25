const promos = [
  { icon: 'bi-trophy-fill',      label: 'App Reward\nRs789',   color: '#7c3aed' },
  { icon: 'bi-download',         label: 'Download App\nRs500',  color: '#059669' },
  { icon: 'bi-currency-rupee',   label: 'App Reward\nRs789',   color: '#2563eb' },
  { icon: 'bi-cloud-download',   label: 'Download IO\nRs777',  color: '#16a34a' },
  { icon: 'bi-gift-fill',        label: 'Download\nF999',      color: '#dc2626' },
]

export default function PromoIconsRow() {
  return (
    <div className="promo-icons-row" role="list" aria-label="Promotions">
      {promos.map((p, i) => (
        <div
          key={i}
          className="promo-icon-item"
          role="listitem"
          tabIndex={0}
          aria-label={p.label.replace('\n', ' ')}
        >
          <div className="promo-icon-circle" style={{ borderColor: p.color }}>
            <i className={`bi ${p.icon}`} style={{ color: p.color }}></i>
          </div>
          <span className="promo-icon-label">{p.label.split('\n').map((line, j) => (
            <span key={j} style={{ display: 'block' }}>{line}</span>
          ))}</span>
        </div>
      ))}
    </div>
  )
}
