import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/',        icon: 'bi-house-fill',      label: 'Home',    title: 'Go to Home',          auth: null },
  { path: '/promo',   icon: 'bi-gift-fill',        label: 'Promo',   title: 'View Promotions',     auth: null },
  { path: null,       icon: 'bi-person-plus-fill', label: 'Register',title: 'Create an account',   auth: 'register' },
  { path: '/support', icon: 'bi-headset',          label: 'Support', title: 'Customer Support 24/7', auth: null },
  { path: '/profile', icon: 'bi-person-circle',    label: 'Profile', title: 'My Profile',          auth: null },
]

export default function BottomNav({ onAuth }) {
  const navigate    = useNavigate()
  const { pathname } = useLocation()

  const handleClick = (item) => {
    if (item.auth) {
      onAuth(item.auth)
    } else if (item.path) {
      navigate(item.path)
    }
  }

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {navItems.map(item => (
        <button
          key={item.label}
          className={`bottom-nav-item${pathname === item.path ? ' active' : ''}`}
          onClick={() => handleClick(item)}
          aria-label={item.label}
          title={item.title}
        >
          <i className={`bi ${item.icon}`}></i>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
