import logo from '../assets/logo.png'
import useInstallPrompt from '../hooks/useInstallPrompt'
import toast from 'react-hot-toast'

export default function DownloadBanner() {
  const { prompt, installed, triggerInstall } = useInstallPrompt()

  const handleClick = async (e) => {
    e.preventDefault()
    if (prompt) {
      await triggerInstall()
    } else {
      toast('To install: tap Share → Add to Home Screen', { icon: '📲', duration: 4000 })
    }
  }

  if (installed) return null

  return (
    <div className="download-banner" role="banner" aria-label="Install AS777 App">
      <div className="download-banner-left">
        <img src={logo} alt="AS777" className="download-banner-logo" />
        <div className="download-banner-text">
          <span className="download-banner-title">AS777 Official App</span>
          <span className="download-banner-sub">Fast · Secure · 24/7</span>
        </div>
      </div>
      <button
        className="download-banner-btn"
        aria-label="Download APK"
        onClick={handleClick}
      >
        <i className="bi bi-android2" aria-hidden="true"></i>
        Download APK
      </button>
    </div>
  )
}
