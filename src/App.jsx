import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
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
import WithdrawMain from './pages/WithdrawMain'
import Records      from './pages/Records'
import Account      from './pages/Account'
import Chat         from './pages/Chat'
import Notifications from './pages/Notifications'
import InviteUsers from './pages/InviteUsers'
import NotFound from './pages/NotFound'

// Admin pages
import AdminLogin   from './pages/admin/AdminLogin'
import RequireAdmin  from './pages/admin/RequireAdmin'
import AdminLayout  from './pages/admin/AdminLayout'
import Dashboard    from './pages/admin/Dashboard'
import Deposits     from './pages/admin/Deposits'
import Withdrawals  from './pages/admin/Withdrawals'
import Users        from './pages/admin/Users'
import Settings     from './pages/admin/Settings'
import AdminProfile from './pages/admin/AdminProfile'
import PromoBanners from './pages/admin/PromoBanners'
import AdminBonuses from './pages/admin/AdminBonuses'
import AutoBonus    from './pages/admin/AutoBonus'
import ReferralSettings from './pages/admin/ReferralSettings'
import Feedbacks       from './pages/admin/Feedbacks'
import AdminChat       from './pages/admin/AdminChat'
import './pages/admin/admin.css'

function UserShell() {
  return (
    <div className="app-shell">
      <PageLoader />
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
        <Route path="/User/WithdrawMain" element={<WithdrawMain />} />
        <Route path="/User/Records"      element={<Records />} />
        <Route path="/User/Account"      element={<Account />} />
        <Route path="/User/Notifications" element={<Notifications />} />
        <Route path="/Invite/Users"  element={<InviteUsers />} />        <Route path="*"              element={<NotFound />} />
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

      <NotificationProvider>
        <Routes>
          {/* Admin login — seedha render, koi guard nahi */}
          <Route path="/x7k9-panel/login" element={<AdminLogin />} />

          {/* RequireAdmin: server se role verify karta hai — fail hone pe login redirect */}
          <Route element={<RequireAdmin />}>
            {/* Admin dashboard routes — layout AdminLayout ke andar */}
            <Route path="/x7k9-panel" element={<AdminLayout />}>
              <Route index                   element={<Dashboard />} />
              <Route path="dashboard"        element={<Dashboard />} />
              <Route path="users"            element={<Users />} />
              <Route path="banners"          element={<PromoBanners />} />
              <Route path="bonuses"          element={<AdminBonuses />} />
              <Route path="auto-bonus"            element={<AutoBonus />} />
              <Route path="referral-settings"      element={<ReferralSettings />} />
              <Route path="feedback"                element={<Feedbacks />} />
              <Route path="chat"                    element={<AdminChat />} />
              <Route path="deposits"         element={<Deposits />} />
              <Route path="withdrawals"      element={<Withdrawals />} />
              <Route path="settings"         element={<Settings />} />
              <Route path="profile"          element={<AdminProfile />} />
            </Route>
          </Route>

          {/* User facing routes */}
          <Route path="/User/Chat" element={<Chat />} />
          <Route path="/*" element={<UserShell />} />
        </Routes>
      </NotificationProvider>
    </AuthProvider>
  )
}
