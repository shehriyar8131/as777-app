import logo from '../assets/logo.png'
import { APK_URL } from '../config'
import useInstallPrompt from '../hooks/useInstallPrompt'

// Device detection
const isAndroid = () => /Android/i.test(navigator.userAgent)
const isIOS     = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)

export default function DownloadBanner() {
  const { prompt, installed, triggerInstall } = useInstallPrompt()

  const handleClick = async (e) => {
    if (isAndroid()) {
      // Android: direct APK download
      return // let the <a> tag handle it naturally
    }
    if (isIOS()) {
      // iOS: Safari Add to Home Screen — can't trigger programmatically, just let link go
      return
    }
    // Desktop: trigger PWA install prompt if available
    if (prompt) {
      e.preventDefault()
      await triggerInstall()
    }
    // If no prompt available on desktop, fall through to APK download
  }

  const label = isAndroid()
    ? 'Download APK'
    : isIOS()
    ? 'Add to Home Screen'
    : prompt
    ? 'Install App'
    : 'Download APK'

  const icon = isAndroid()
    ? 'bi-android2'
    : isIOS()
    ? 'bi-phone'
    : prompt
    ? 'bi-download'
    : 'bi-android2'

  if (installed) return null

  return (
    <div className="download-banner" role="banner" aria-label="Download AS777 App">
      <div className="download-banner-left">
        <img src={logo} alt="AS777" className="download-banner-logo" />
        <div className="download-banner-text">
          <span className="download-banner-title">AS777 Official App</span>
          <span className="download-banner-sub">Fast · Secure · 24/7</span>
        </div>
      </div>
      <a
        href={APK_URL}
        className="download-banner-btn"
        aria-label={label}
        download={isAndroid()}
        onClick={handleClick}
      >
        <i className={`bi ${icon}`} aria-hidden="true"></i>
        {label}
      </a>
    </div>
  )
}
