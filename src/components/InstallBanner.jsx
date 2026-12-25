import { useState } from 'react'
import toast from 'react-hot-toast'
import useInstallPrompt from '../hooks/useInstallPrompt'
import logo from '../assets/logo.png'

// Detect mobile/tablet
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)

export default function InstallBanner() {
  const { prompt, installed, triggerInstall } = useInstallPrompt()
  const [dismissed, setDismissed] = useState(false)

  if (installed || dismissed || !prompt) return null

  const mobile = isMobile()

  const handleInstall = async () => {
    await triggerInstall()
    toast.success('AS777 installed successfully!')
  }

  // ── Mobile: full-width bottom sheet banner ──
  if (mobile) {
    return (
      <div className="install-mobile" role="banner" aria-label="Install AS777 App">
        <div className="install-mobile-left">
          <img src={logo} alt="AS777" className="install-mobile-logo" />
          <div className="install-mobile-text">
            <span className="install-mobile-title">Install AS777 App</span>
            <span className="install-mobile-sub">Faster · Secure · Offline ready</span>
          </div>
        </div>
        <div className="install-mobile-actions">
          <button
            className="install-btn"
            onClick={handleInstall}
            title="Install AS777 on your phone"
            aria-label="Install app"
          >
            <i className="bi bi-download" aria-hidden="true"></i> Install
          </button>
          <button
            className="install-dismiss"
            onClick={() => setDismissed(true)}
            title="Dismiss"
            aria-label="Dismiss"
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    )
  }

  // ── Desktop: small inline chip in top bar (rendered inside DownloadBanner slot via portal-less approach) ──
  // We return a fixed top-right chip
  return (
    <div className="install-desktop" role="complementary" aria-label="Install AS777">
      <span className="install-desktop-text">
        <i className="bi bi-display" aria-hidden="true"></i> Add to Desktop
      </span>
      <button
        className="install-desktop-btn"
        onClick={handleInstall}
        title="Install AS777 as a desktop app"
        aria-label="Install desktop app"
      >
        Install
      </button>
      <button
        className="install-dismiss-sm"
        onClick={() => setDismissed(true)}
        title="Dismiss"
        aria-label="Dismiss"
      >
        <i className="bi bi-x" aria-hidden="true"></i>
      </button>
    </div>
  )
}
