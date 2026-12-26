import logo from '../assets/logo.png'
import { APK_URL } from '../config'

export default function DownloadBanner() {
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
        aria-label="Download APK"
        download
      >
        <i className="bi bi-android2" aria-hidden="true"></i>
        Download APK
      </a>
    </div>
  )
}
