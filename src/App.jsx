import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import DownloadBanner from './components/DownloadBanner'
import TopNav from './components/TopNav'
import Footer from './components/Footer'
import BottomNav from './components/BottomNav'
import PageLoader from './components/PageLoader'
import Home from './pages/Home'
import Promo from './pages/Promo'
import Support from './pages/Support'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import Deposit from './pages/Deposit'
import Withdraw from './pages/Withdraw'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <div className="app-shell">
      <PageLoader />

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

      <div className="sticky-header">
        <DownloadBanner />
        <TopNav />
      </div>

      <Routes>
        <Route path="/"               element={<Home />} />
        <Route path="/Home"           element={<Home />} />
        <Route path="/Promo"          element={<Promo />} />
        <Route path="/User/Support"   element={<Support />} />
        <Route path="/User/Profile"   element={<Profile />} />
        <Route path="/User/Login"     element={<Login />} />
        <Route path="/User/Register"  element={<Register />} />
        <Route path="/User/Deposit"   element={<Deposit />} />
        <Route path="/User/Withdraw"  element={<Withdraw />} />
        <Route path="*"               element={<NotFound />} />
      </Routes>

      <Footer />
      <BottomNav />
    </div>
  )
}
