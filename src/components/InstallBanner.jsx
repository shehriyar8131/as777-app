import { useState } from 'react'
import toast from 'react-hot-toast'
import useInstallPrompt from '../hooks/useInstallPrompt'
import logo from '../assets/logo.png'

export default function InstallBanner() {
  const { prompt, installed, triggerInstall } = useInstallPrompt()
  const [dismissed, setDismissed] = useState(false)

  if (installed || dismissed || !prompt) return null

  const handleInstall = async () => {
    await triggerInstall()
    toast.success('AS777 app installed successfully!')
  }

  return (
    <div className="install-banner" role="banner" aria-label="Install AS777 App">
      <div className="install-banner-left">
        <img src={logo} alt="AS777" className="install-banner-logo" />
        <div className="install-banner-text">
          <span className="install-banner-title">Install AS777 App</span>
          <span className="install-banner-sub">Play faster, offline ready</span>
        </div>
      </div>
      <div className="install-banner-actions">
        <button
          className="install-btn"
          onClick={handleInstall}
          title="Install AS777 on your device"
          aria-label="Install app"
        >
          <i className="bi bi-download" aria-hidden="true"></i> Install
        </button>
        <button
          className="install-dismiss"
          onClick={() => setDismissed(true)}
          title="Dismiss"
          aria-label="Dismiss install prompt"
        >
          <i className="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  )
}
