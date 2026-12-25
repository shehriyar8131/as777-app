import toast from 'react-hot-toast'
import logo from '../assets/logo.png'

export default function DownloadBanner() {
  const handleDownload = () => {
    toast.error('APK download coming soon — under development!', {
      icon: <i className="bi bi-tools" style={{ color: '#39ff14' }}></i>,
    })
  }

  return (
    <div className="download-banner" role="banner" aria-label="Download AS777 App">
      <div className="download-banner-left">
        <img src={logo} alt="AS777" className="download-banner-logo" />
        <div className="download-banner-text">
          <span className="download-banner-title">AS777 Official App</span>
          <span className="download-banner-sub">Fast · Secure · 24/7</span>
        </div>
      </div>
      <button className="download-banner-btn" onClick={handleDownload} aria-label="Download APK">
        <i className="bi bi-android2" aria-hidden="true"></i>
        Download APK
      </button>
    </div>
  )
}
