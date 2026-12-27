import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import DownloadBanner from './components/DownloadBanner'
import TopNav from './components/TopNav'
import Footer from './components/Footer'
import BottomNav from './components/BottomNav'
import PageLoader from './components/PageLoader'

// User pages
import Home     from './pages/Home'
import Promo    from './pages/Promo'
import Support  from './pages/Support'
import Profile  from './pages/Profile'
import Login    from './pages/Login'
import Register from './pages/Register'
import Deposit  from './pages/Deposit'
import Withdraw from './pages/Withdraw'
import NotFound from './pages/NotFound'

// Admin pages — secret route, never linked in user UI
import AdminLogin  from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import Dashboard   from './pages/admin/Dashboard'
import Deposits    from './pages/admin/Deposits'
import Withdrawals from './pages/admin/Withdrawals'
import Users       from './pages/admin/Users'
import Settings    from './pages/admin/Settings'
import './pages/admin/admin.css'

/* ── Shell wrapper used only for user-facing pages ─────── */
function UserShell() {
  return (
    <div className="app-shell">
      <div className="sticky-header">
        <DownloadBanner />
        <TopNav />
      </div>

      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/Home"          element={<Home />} />
        <Route path="/Promo"         element={<Promo />} />
        <Route path="/User/Support"  element={<Support />} />
        <Route path="/User/Profile"  element={<Profile />} />
        <Route path="/User/Login"    element={<Login />} />
        <Route path="/User/Register" element={<Register />} />
        <Route path="/User/Deposit"  element={<Deposit />} />
        <Route path="/User/Withdraw" element={<Withdraw />} />
        <Route path="*"              element={<NotFound />} />
      </Routes>

      <Footer />
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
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

      <PageLoader />

      <Routes>
        {/* ── Hidden admin panel — no link anywhere in user UI ── */}
        <Route path="/x7k9-panel" element={<AdminLogin />} />
        <Route path="/x7k9-panel/" element={<AdminLogin />} />
        <Route path="/x7k9-panel/*" element={<AdminLayout />}>
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="deposits"    element={<Deposits />} />
          <Route path="withdrawals" element={<Withdrawals />} />
          <Route path="users"       element={<Users />} />
          <Route path="settings"    element={<Settings />} />
          <Route index              element={<Dashboard />} />
        </Route>

        {/* ── All user-facing routes ── */}
        <Route path="/*" element={<UserShell />} />
      </Routes>
    </AuthProvider>
  )
}
