import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_GUEST = [
  { path: '/Home',          icon: 'bi-house-fill',      label: 'Home'     },
  { path: '/Promo',         icon: 'bi-gift-fill',        label: 'Promo'    },
  { path: '/User/Register', icon: 'bi-person-plus-fill', label: 'Register' },
  { path: '/User/Support',  icon: 'bi-headset',          label: 'Support'  },
  { path: '/User/Profile',  icon: 'bi-person-circle',    label: 'Profile'  },
]

const NAV_USER = [
  { path: '/Home',          icon: 'bi-house-fill',      label: 'Home'     },
  { path: '/Promo',         icon: 'bi-gift-fill',        label: 'Promo'    },
  { path: '/Invite/Users',  icon: 'bi-share-fill',       label: 'Invite'   },
  { path: '/User/Support',  icon: 'bi-headset',          label: 'Support'  },
  { path: '/User/Profile',  icon: 'bi-person-circle',    label: 'Profile'  },
]

export default function BottomNav() {
  const navigate           = useNavigate()
  const { pathname }       = useLocation()
  const { user, unclaimedCount } = useAuth()

  const NAV = user ? NAV_USER : NAV_GUEST

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {NAV.map(item => {
        const isActive = pathname === item.path || (item.path === '/Home' && pathname === '/')
        const badge    = (item.path === '/Promo' || item.path === '/Invite/Users') && unclaimedCount > 0 ? unclaimedCount : 0
        return (
          <button
            key={item.path}
            className={`bottom-nav-item${isActive ? ' active' : ''}`}
            onClick={() => navigate(item.path)}
            aria-label={item.label}
          >
            <span className="bnav-icon-wrap">
              <i className={`bi ${item.icon}`}></i>
              {badge > 0 && (
                <span className="bnav-badge">{badge > 9 ? '9+' : badge}</span>
              )}
            </span>
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
