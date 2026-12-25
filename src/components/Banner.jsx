import { useState, useEffect, useRef } from 'react'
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
  const startX = useRef(null)

  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % slides.length), 4000)
    return () => clearInterval(t)
  }, [])

  // swipe support
  const onTouchStart = e => { startX.current = e.touches[0].clientX }
  const onTouchEnd = e => {
    if (startX.current === null) return
    const diff = startX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      setActive(a => diff > 0 ? (a + 1) % slides.length : (a - 1 + slides.length) % slides.length)
    }
    startX.current = null
  }

  return (
    <section
      className="banner-section"
      aria-label="Promotional banners"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="banner-track">
        {slides.map((slide, i) => (
          <img
            key={i}
            src={slide.img}
            alt={slide.alt}
            className={`banner-img${i === active ? ' banner-img--active' : ''}`}
          />
        ))}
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
