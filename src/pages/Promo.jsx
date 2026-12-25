import toast from 'react-hot-toast'

const promos = [
  {
    id: 1,
    title: 'Invite a Friend',
    icon: 'bi-people-fill',
    amount: 'Rs 600',
    desc: 'Invite your friends to join AS777 and earn Rs600 for every successful referral. No limit on referrals!',
    tag: 'Referral',
  },
  {
    id: 2,
    title: 'Welcome Bonus',
    icon: 'bi-gift-fill',
    amount: 'Rs 1000',
    desc: 'New members get a welcome bonus up to Rs1000 on their first deposit. Minimum deposit Rs300 required.',
    tag: 'New Member',
  },
  {
    id: 3,
    title: 'Daily Check-in',
    icon: 'bi-calendar-check-fill',
    amount: 'Rs 200',
    desc: 'Log in every day and claim your daily reward. The more consecutive days, the bigger the bonus.',
    tag: 'Daily',
  },
  {
    id: 4,
    title: 'App Download Reward',
    icon: 'bi-download',
    amount: 'Rs 789',
    desc: 'Download the AS777 app and get an instant Rs789 reward credited to your wallet.',
    tag: 'App',
  },
  {
    id: 5,
    title: 'Deposit Bonus',
    icon: 'bi-wallet2',
    amount: '15%',
    desc: 'Get a 15% bonus on every deposit you make. Valid every day, no maximum limit.',
    tag: 'Deposit',
  },
]

export default function Promo() {
  const handleClaim = (title) => {
    toast.error(`"${title}" is under maintenance. Please check back later!`, {
      duration: 3500,
    })
  }

  return (
    <main>
      <div className="page-title-bar">
        <i className="bi bi-gift-fill" style={{ color: '#39ff14', marginRight: 8 }} aria-hidden="true"></i>
        Promotions
      </div>

      {promos.map(promo => (
        <article key={promo.id} className="promo-card" aria-label={promo.title}>
          <div className="promo-card-header">
            <i className={`bi ${promo.icon}`} style={{ marginRight: 8 }} aria-hidden="true"></i>
            {promo.title}
            <span
              style={{
                float: 'right',
                fontSize: 11,
                background: 'rgba(0,0,0,0.3)',
                padding: '2px 8px',
                borderRadius: 10,
              }}
            >
              {promo.tag}
            </span>
          </div>
          <div className="promo-card-body">
            <span className="amount">{promo.amount}</span>
            <p>{promo.desc}</p>
            <button
              className="btn-claim"
              onClick={() => handleClaim(promo.title)}
              aria-label={`Claim ${promo.title}`}
            >
              <i className="bi bi-lightning-fill" aria-hidden="true"></i> Claim Now
            </button>
          </div>
        </article>
      ))}
    </main>
  )
}
