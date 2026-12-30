import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const API       = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY      = 'as777_token'
const ACTIVE_KEY = 'as777_last_active'
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

// Returns true if the last-active timestamp is older than 30 days (or missing)
function isSessionExpired() {
  const ts = localStorage.getItem(ACTIVE_KEY)
  if (!ts) return false // no timestamp yet — don't expire on first load
  return Date.now() - Number(ts) > THIRTY_DAYS_MS
}

function touchActive() {
  localStorage.setItem(ACTIVE_KEY, String(Date.now()))
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(() => {
    // On init: if 30 days have passed since last activity, clear token immediately
    if (isSessionExpired()) {
      localStorage.removeItem(TKEY)
      localStorage.removeItem(ACTIVE_KEY)
      return null
    }
    return localStorage.getItem(TKEY) || null
  })
  const [loading, setLoading] = useState(true)
  const [unclaimedCount, setUnclaimedCount] = useState(0)
  const pollRef = useRef(null)

  const authFetch = useCallback(async (path, opts = {}) => {
    touchActive() // any authenticated request = user is active
    return fetch(`${API}${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opts.headers || {}),
      },
      credentials: 'include',
    })
  }, [token])

  // Refresh balance from server
  const refreshBalance = useCallback(async () => {
    if (!token) return
    try {
      touchActive()
      const res  = await fetch(`${API}/api/users/balance`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (data.success) {
        setUser(prev => prev ? { ...prev, balance: data.balance, points: data.points } : prev)
      }
    } catch {}
  }, [token])

  // Fetch unclaimed bonus count (regular + referral bonuses)
  const refreshUnclaimed = useCallback(async () => {
    if (!token) { setUnclaimedCount(0); return }
    try {
      const [b1, b2] = await Promise.all([
        fetch(`${API}/api/bonuses/my`,          { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${API}/api/referral-bonuses/my`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ])
      const regularUnclaimed  = (b1.bonuses || []).filter(b => !b._claimed).length
      const referralUnclaimed = (b2.claims  || []).filter(c => c.status === 'unclaimed').length
      setUnclaimedCount(regularUnclaimed + referralUnclaimed)
    } catch {}
  }, [token])

  // Verify token on mount
  useEffect(() => {
    if (!token) { setLoading(false); return }
    authFetch('/api/auth/me')
      .then(r => r.json())
      .then(d => { if (d.success) setUser(d.user) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line

  // Poll balance + unclaimed every 60s while logged in (not /me — only balance & unclaimed)
  useEffect(() => {
    if (!token) {
      clearInterval(pollRef.current)
      setUnclaimedCount(0)
      return
    }
    // immediate first fetch
    refreshBalance()
    refreshUnclaimed()
    // then every 60 seconds
    pollRef.current = setInterval(() => {
      refreshBalance()
      refreshUnclaimed()
    }, 60000)
    return () => clearInterval(pollRef.current)
  }, [token, refreshBalance, refreshUnclaimed])

  const login = async (username, password) => {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    })
    const data = await res.json()
    if (!data.success) throw new Error(data.message || 'Login failed')
    setToken(data.token)
    setUser(data.user)
    localStorage.setItem(TKEY, data.token)
    touchActive() // record login time as first activity
    return data.user
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setUnclaimedCount(0)
    clearInterval(pollRef.current)
    localStorage.removeItem(TKEY)
    localStorage.removeItem(ACTIVE_KEY)
  }

  const refreshUser = async () => {
    if (!token) return
    const res  = await authFetch('/api/auth/me')
    const data = await res.json()
    if (data.success) setUser(data.user)
  }

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      unclaimedCount,
      login, logout, authFetch,
      refreshUser, refreshBalance, refreshUnclaimed,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
