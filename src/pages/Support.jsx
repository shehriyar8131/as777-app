import toast from 'react-hot-toast'

const options = [
  {
    id: 1,
    icon: 'bi-whatsapp',
    title: 'WhatsApp',
    desc: 'Chat with us on WhatsApp',
    color: '#25d366',
    available: true,
    action: () => window.open('https://wa.me/923000000000', '_blank'),
  },
  {
    id: 2,
    icon: 'bi-telegram',
    title: 'Telegram',
    desc: 'Join our Telegram support',
    color: '#0088cc',
    available: true,
    action: () => window.open('https://t.me/as777support', '_blank'),
  },
  {
    id: 3,
    icon: 'bi-chat-dots-fill',
    title: 'Live Chat',
    desc: '24/7 live chat support',
    color: '#39ff14',
    available: false,
  },
  {
    id: 4,
    icon: 'bi-envelope-fill',
    title: 'Email Support',
    desc: 'support@as777.com',
    color: '#a78bfa',
    available: true,
    action: () => window.open('mailto:support@as777.com'),
  },
  {
    id: 5,
    icon: 'bi-question-circle-fill',
    title: 'FAQ',
    desc: 'Frequently asked questions',
    color: '#fbbf24',
    available: false,
  },
]

export default function Support() {
  const handleClick = (opt) => {
    if (opt.available) {
      opt.action()
    } else {
      toast.error(`"${opt.title}" is under development. Coming soon!`, {
        duration: 3000,
      })
    }
  }

  return (
    <main>
      <div className="page-title-bar">
        <i className="bi bi-headset" style={{ color: '#39ff14', marginRight: 8 }} aria-hidden="true"></i>
        Customer Support
      </div>

      <p style={{ padding: '10px 14px', fontSize: 13, color: '#666' }}>
        We are here to help 24/7. Choose your preferred contact method below.
      </p>

      {options.map(opt => (
        <div
          key={opt.id}
          className="support-option"
          onClick={() => handleClick(opt)}
          role="button"
          tabIndex={0}
          aria-label={opt.title}
          onKeyDown={e => e.key === 'Enter' && handleClick(opt)}
          style={{ opacity: opt.available ? 1 : 0.6 }}
        >
          <div
            className="support-option-icon"
            style={{ background: `linear-gradient(135deg, ${opt.color}80, ${opt.color})` }}
          >
            <i className={`bi ${opt.icon}`} aria-hidden="true"></i>
          </div>
          <div className="support-option-text">
            <strong>
              {opt.title}
              {!opt.available && (
                <span style={{
                  marginLeft: 8,
                  fontSize: 10,
                  background: '#39ff1420',
                  color: '#39ff14',
                  border: '1px solid #39ff1440',
                  padding: '1px 7px',
                  borderRadius: 8,
                  fontWeight: 600,
                }}>
                  Soon
                </span>
              )}
            </strong>
            <span>{opt.desc}</span>
          </div>
          <i className="bi bi-chevron-right arrow" aria-hidden="true"></i>
        </div>
      ))}
    </main>
  )
}
