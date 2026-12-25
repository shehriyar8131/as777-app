import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/',         icon: 'bi-house-fill',       label: 'Home',     title: 'Go to Home' },
  { path: '/promo',    icon: 'bi-gift-fill',         label: 'Promo',    title: 'View Promotions' },
  { path: '/register', icon: 'bi-person-plus-fill',  label: 'Register', title: 'Create an account' },
  { path: '/support',  icon: 'bi-headset',           label: 'Support',  title: 'Customer Support 24/7' },
  { path: '/profile',  icon: 'bi-person-circle',     label: 'Profile',  title: 'My Profile' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {navItems.map(({ path, icon, label, title }) => (
        <button
          key={path}
          className={`bottom-nav-item${pathname === path ? ' active' : ''}`}
          onClick={() => navigate(path)}
          aria-label={label}
          aria-current={pathname === path ? 'page' : undefined}
          title={title}
        >
          <i className={`bi ${icon}`}></i>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
