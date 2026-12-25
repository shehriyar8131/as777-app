const options = [
  {
    id: 1,
    icon: 'bi-whatsapp',
    title: 'WhatsApp',
    desc: 'Chat with us on WhatsApp',
    color: '#25d366',
    action: () => window.open('https://wa.me/923000000000', '_blank'),
  },
  {
    id: 2,
    icon: 'bi-telegram',
    title: 'Telegram',
    desc: 'Join our Telegram support',
    color: '#0088cc',
    action: () => window.open('https://t.me/as777support', '_blank'),
  },
  {
    id: 3,
    icon: 'bi-chat-dots-fill',
    title: 'Live Chat',
    desc: '24/7 live chat support',
    color: '#e63946',
    action: () => {},
  },
  {
    id: 4,
    icon: 'bi-envelope-fill',
    title: 'Email Support',
    desc: 'support@as777.com',
    color: '#7c3aed',
    action: () => window.open('mailto:support@as777.com'),
  },
  {
    id: 5,
    icon: 'bi-question-circle-fill',
    title: 'FAQ',
    desc: 'Frequently asked questions',
    color: '#f4a261',
    action: () => {},
  },
]

export default function Support() {
  return (
    <main>
      <div className="page-title-bar">
        <i className="bi bi-headset" style={{ color: '#e63946', marginRight: 8 }} aria-hidden="true"></i>
        Customer Support
      </div>

      <p style={{ padding: '10px 14px', fontSize: 13, color: '#888' }}>
        We are here to help 24/7. Choose your preferred contact method below.
      </p>

      {options.map(opt => (
        <div
          key={opt.id}
          className="support-option"
          onClick={opt.action}
          role="button"
          tabIndex={0}
          aria-label={opt.title}
          onKeyDown={e => e.key === 'Enter' && opt.action()}
        >
          <div className="support-option-icon" style={{ background: `linear-gradient(135deg, ${opt.color}99, ${opt.color})` }}>
            <i className={`bi ${opt.icon}`} aria-hidden="true"></i>
          </div>
          <div className="support-option-text">
            <strong>{opt.title}</strong>
            <span>{opt.desc}</span>
          </div>
          <i className="bi bi-chevron-right arrow" aria-hidden="true"></i>
        </div>
      ))}
    </main>
  )
}
