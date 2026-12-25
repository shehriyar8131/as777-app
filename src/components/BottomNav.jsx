import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/',         icon: 'bi-house-fill',       label: 'Home' },
  { path: '/promo',    icon: 'bi-gift-fill',         label: 'Promo' },
  { path: '/register', icon: 'bi-person-plus-fill',  label: 'Register' },
  { path: '/support',  icon: 'bi-headset',           label: 'Support' },
  { path: '/profile',  icon: 'bi-person-circle',     label: 'Profile' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {navItems.map(({ path, icon, label }) => (
        <button
          key={path}
          className={`bottom-nav-item${pathname === path ? ' active' : ''}`}
          onClick={() => navigate(path)}
          aria-label={label}
          aria-current={pathname === path ? 'page' : undefined}
        >
          <i className={`bi ${icon}`}></i>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
