import { useState, useEffect } from 'react'
import logo from '../assets/logo.png'

const slides = [
  {
    headline: 'Invite a Friend',
    sub: 'Earn Rs600',
    bg: 'linear-gradient(135deg, #0d0d2b 0%, #1a1a4e 60%, #0d0d2b 100%)',
  },
  {
    headline: 'Welcome Bonus',
    sub: 'Up to Rs1000',
    bg: 'linear-gradient(135deg, #1a0d2b 0%, #3a1a4e 60%, #1a0d2b 100%)',
  },
  {
    headline: 'Daily Reward',
    sub: 'Claim Rs200',
    bg: 'linear-gradient(135deg, #0d1a2b 0%, #1a3a4e 60%, #0d1a2b 100%)',
  },
]

export default function Banner() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % slides.length), 3500)
    return () => clearInterval(t)
  }, [])

  const slide = slides[active]

  return (
    <section className="banner-section" aria-label="Promotional banners">
      <div className="banner-slide" style={{ background: slide.bg }}>
        <div className="banner-text">
          <img src={logo} alt="AS777" className="banner-logo" />
          <h2>{slide.headline}</h2>
          <p>{slide.sub}</p>
        </div>
      </div>
      <div className="banner-dots" role="tablist" aria-label="Banner navigation">
        {slides.map((_, i) => (
          <span
            key={i}
            className={i === active ? 'active' : ''}
            role="tab"
            aria-selected={i === active}
            aria-label={`Slide ${i + 1}`}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </section>
  )
}
