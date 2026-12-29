import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(() => localStorage.getItem('as777_token') || null)
  const [loading, setLoading] = useState(true)
  const [unclaimedCount, setUnclaimedCount] = useState(0)
  const pollRef = useRef(null)

  const authFetch = useCallback(async (path, opts = {}) => {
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

  // Fetch unclaimed bonus count
  const refreshUnclaimed = useCallback(async () => {
    if (!token) { setUnclaimedCount(0); return }
    try {
      const res  = await fetch(`${API}/api/bonuses/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setUnclaimedCount((data.bonuses || []).filter(b => !b._claimed).length)
      }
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
    localStorage.setItem('as777_token', data.token)
    return data.user
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setUnclaimedCount(0)
    clearInterval(pollRef.current)
    localStorage.removeItem('as777_token')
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
