import { useState } from 'react'

const message = 'Collection – Must have! If you have any questions, please contact customer service. Welcome to AS777!'

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <div className="announcement-bar" role="status" aria-live="polite" aria-label="Announcement">
      <i className="bi bi-volume-up-fill announce-icon" aria-hidden="true"></i>
      <div className="marquee-wrap announce-text">
        <span className="marquee-inner">{message}</span>
      </div>
      <button
        className="announce-close"
        onClick={() => setVisible(false)}
        aria-label="Dismiss announcement"
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <i className="bi bi-x-lg" style={{ color: '#666', fontSize: 14 }} aria-hidden="true"></i>
      </button>
    </div>
  )
}
