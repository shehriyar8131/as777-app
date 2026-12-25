import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import DownloadBanner from './components/DownloadBanner'
import InstallBanner from './components/InstallBanner'
import TopNav from './components/TopNav'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Promo from './pages/Promo'
import Register from './pages/Register'
import Login from './pages/Login'
import Support from './pages/Support'
import Profile from './pages/Profile'

export default function App() {
  return (
    <div className="app-shell">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#0d0d0d',
            color: '#fff',
            border: '1px solid #39ff1440',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '600',
            boxShadow: '0 0 20px #39ff1420',
            maxWidth: '340px',
          },
          success: { iconTheme: { primary: '#39ff14', secondary: '#000' } },
          error:   { iconTheme: { primary: '#ff4444', secondary: '#fff' } },
        }}
      />

      {/* PWA install prompt — shows automatically when browser fires beforeinstallprompt */}
      <InstallBanner />

      <div className="sticky-header">
        <DownloadBanner />
        <TopNav />
      </div>

      <Routes>
        <Route path="/"         element={<Home />} />
        <Route path="/promo"    element={<Promo />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/support"  element={<Support />} />
        <Route path="/profile"  element={<Profile />} />
      </Routes>

      <BottomNav />
    </div>
  )
}
