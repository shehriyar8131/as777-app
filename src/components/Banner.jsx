import { useState, useEffect, useRef } from 'react'
import banner1 from '../assets/1.png'
import banner2 from '../assets/2.png'
import banner3 from '../assets/3.png'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const DEFAULT_SLIDES = [
  { imageUrl: banner1, title: 'Invite a Friend – Earn Rs600',           link: '' },
  { imageUrl: banner2, title: 'Redeem Code Money – Rs99,999',           link: '' },
  { imageUrl: banner3, title: 'AS777 – Redeem Code Money Rs99,999',     link: '' },
]

export default function Banner() {
  const [slides, setSlides] = useState(DEFAULT_SLIDES)
  const [active, setActive] = useState(0)
  const startX              = useRef(null)

  /* Load banners from DB — fallback to defaults if API fails */
  useEffect(() => {
    fetch(`${API}/api/banners`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.banners?.length) setSlides(d.banners)
      })
      .catch(() => {/* keep defaults */})
  }, [])

  /* Auto-advance */
  useEffect(() => {
    if (slides.length <= 1) return
    const t = setInterval(() => setActive(a => (a + 1) % slides.length), 4000)
    return () => clearInterval(t)
  }, [slides.length])

  /* Reset index when slides change */
  useEffect(() => { setActive(0) }, [slides])

  /* Swipe support */
  const onTouchStart = e => { startX.current = e.touches[0].clientX }
  const onTouchEnd   = e => {
    if (startX.current === null) return
    const diff = startX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      setActive(a => diff > 0
        ? (a + 1) % slides.length
        : (a - 1 + slides.length) % slides.length)
    }
    startX.current = null
  }

  /* Click: open link in new tab if present */
  const handleClick = (link) => {
    if (!link) return
    window.open(link, '_blank', 'noopener,noreferrer')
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
            src={slide.imageUrl || slide.img}
            alt={slide.title || `Banner ${i + 1}`}
            className={`banner-img${i === active ? ' banner-img--active' : ''}`}
            style={{ cursor: slide.link ? 'pointer' : 'default' }}
            onClick={() => handleClick(slide.link)}
          />
        ))}
      </div>

      {slides.length > 1 && (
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
      )}
    </section>
  )
}
