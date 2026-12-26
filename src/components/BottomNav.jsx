import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/Home',         icon: 'bi-house-fill',       label: 'Home',     title: 'Go to Home' },
  { path: '/Promo',        icon: 'bi-gift-fill',         label: 'Promo',    title: 'View Promotions' },
  { path: '/User/Register',icon: 'bi-person-plus-fill',  label: 'Register', title: 'Create an account' },
  { path: '/User/Support', icon: 'bi-headset',           label: 'Support',  title: 'Customer Support 24/7' },
  { path: '/User/Profile', icon: 'bi-person-circle',     label: 'Profile',  title: 'My Profile' },
]

export default function BottomNav() {
  const navigate     = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {navItems.map(item => (
        <button
          key={item.path}
          className={`bottom-nav-item${(pathname === item.path || (item.path === '/Home' && pathname === '/')) ? ' active' : ''}`}
          onClick={() => navigate(item.path)}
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
