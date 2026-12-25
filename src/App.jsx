import { Routes, Route } from 'react-router-dom'
import DownloadBanner from './components/DownloadBanner'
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
