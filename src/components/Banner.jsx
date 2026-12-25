import { useState, useEffect } from 'react'
import banner1 from '../assets/1.png'
import banner2 from '../assets/2.png'
import banner3 from '../assets/3.png'

const slides = [
  { img: banner1, alt: 'Invite a Friend – Earn Rs600' },
  { img: banner2, alt: 'Redeem Code Money – Rs99,999' },
  { img: banner3, alt: 'AS777 – Redeem Code Money Rs99,999' },
]

export default function Banner() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % slides.length), 3500)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="banner-section" aria-label="Promotional banners">
      <div className="banner-slide-img">
        <img
          src={slides[active].img}
          alt={slides[active].alt}
          className="banner-img"
        />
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
