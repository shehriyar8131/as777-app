import toast from 'react-hot-toast'

const promos = [
  { icon: 'bi-trophy-fill',    label: 'App Reward\nRs789',  color: '#39ff14' },
  { icon: 'bi-download',       label: 'Download App\nRs500', color: '#39ff14' },
  { icon: 'bi-currency-rupee', label: 'App Reward\nRs789',  color: '#39ff14' },
  { icon: 'bi-cloud-download', label: 'Download IO\nRs777', color: '#39ff14' },
  { icon: 'bi-gift-fill',      label: 'Daily Bonus\nRs999', color: '#39ff14' },
]

export default function PromoIconsRow() {
  const handleClick = (label) => {
    toast('Under maintenance — coming soon!', {
      icon: '🔧',
      style: {
        background: '#0d0d0d',
        color: '#fff',
        border: '1px solid #39ff1440',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '600',
      },
    })
  }

  return (
    <div className="promo-icons-row" role="list" aria-label="Promotions">
      {promos.map((p, i) => (
        <div
          key={i}
          className="promo-icon-item"
          role="button"
          tabIndex={0}
          aria-label={p.label.replace('\n', ' ')}
          onClick={() => handleClick(p.label)}
          onKeyDown={e => e.key === 'Enter' && handleClick(p.label)}
        >
          <div className="promo-icon-circle" style={{ borderColor: p.color }}>
            <i className={`bi ${p.icon}`} style={{ color: p.color }}></i>
          </div>
          <span className="promo-icon-label">
            {p.label.split('\n').map((line, j) => (
              <span key={j} style={{ display: 'block' }}>{line}</span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
