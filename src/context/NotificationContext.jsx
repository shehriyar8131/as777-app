/**
 * NotificationContext.jsx
 * App-wide notifications for logged-in users.
 *
 * Scope (product decision): notifications fire ONLY for
 *   1. live chat support messages,
 *   2. withdrawal request status changes,
 *   3. feedback review status.
 *
 * Delivery: socket.IO real-time when available + REST polling every 30s
 * as a fallback for hosts where websockets can't stay connected.
 * Browser (Web Push style) notifications are shown when the tab is hidden;
 * in-app toasts are always shown.
 */
import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import toast from 'react-hot-toast'
import { io as socketIO } from 'socket.io-client'
import { useAuth } from './AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const NotificationCtx = createContext(null)

function showBrowserNotif(title, body) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    if (document.visibilityState === 'visible') return   // only when tab hidden
    new Notification(title, { body, icon: '/favico.png', tag: 'as777-notification' })
  } catch {}
}

const TYPE_ICONS = { chat: '💬', withdraw: '💸', feedback: '📝' }

export function NotificationProvider({ children }) {
  const { token, user }       = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)
  const socketRef    = useRef(null)
  const pathnameRef  = useRef(window.location.pathname)

  // Keep pathnameRef in sync without importing useLocation
  useEffect(() => {
    const update = () => { pathnameRef.current = window.location.pathname }
    window.addEventListener('popstate', update)
    // also catch React-Router pushState
    const origPush    = history.pushState.bind(history)
    const origReplace = history.replaceState.bind(history)
    history.pushState    = (...a) => { origPush(...a);    update() }
    history.replaceState = (...a) => { origReplace(...a); update() }
    return () => {
      window.removeEventListener('popstate', update)
      history.pushState    = origPush
      history.replaceState = origReplace
    }
  }, [])

  const onChatPage = () => pathnameRef.current === '/User/Chat'

  const bumpUnread = useCallback((delta = 1) => {
    setUnreadCount(c => c + delta)
  }, [])

  const handleNotification = useCallback((n) => {
    if (!n) return
    bumpUnread(1)
    const icon = TYPE_ICONS[n.type] || '🔔'
    toast(`${icon} ${n.title || 'Notification'}`, { duration: 4500 })
    showBrowserNotif(n.title || 'AS777', n.message || '')
  }, [bumpUnread])

  // ask for browser notification permission once logged in
  useEffect(() => {
    if (!token) return
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  }, [token])

  // refresh unread badge (REST — also the polling fallback)
  const refreshUnread = useCallback(async () => {
    if (!token) { setUnreadCount(0); return }
    try {
      const res  = await fetch(`${API}/api/notifications/unread-count`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setUnreadCount(data.count || 0)
    } catch {}
  }, [token])

  // load full list (used by the Notifications page)
  const loadNotifications = useCallback(async (unreadOnly = false) => {
    if (!token) return { notifications: [], unread: 0 }
    try {
      const res  = await fetch(`${API}/api/notifications/my?limit=60${unreadOnly ? '&unreadOnly=true' : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      return { notifications: data.notifications || [], unread: data.unread || 0 }
    } catch { return { notifications: [], unread: 0 } }
  }, [token])

  const markAllRead = useCallback(async () => {
    if (!token) return
    try {
      await fetch(`${API}/api/notifications/read-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      setUnreadCount(0)
    } catch {}
  }, [token])

  // socket: real-time notifications + chat messages arriving anywhere in the app
  useEffect(() => {
    if (!token) return
    const sock = socketIO(API, {
      auth: { token },
      transports: ['websocket', 'polling'],   // polling fallback keeps delivery alive
    })
    socketRef.current = sock

    sock.on('notification', handleNotification)

    sock.on('chat:newMessage', ({ message }) => {
      // when the chat page itself is open it handles its own rendering/toasts
      if (onChatPage()) return
      if (!message || message.sender !== 'admin') return
      const body = message.type === 'text' ? message.text
                 : message.type === 'image' ? '📷 Photo'
                 : '🎤 Voice message'
      bumpUnread(1)
      toast(`💬 As777 Support: ${body}`, { duration: 4500 })
      showBrowserNotif('As777 Support', body || 'New message')
    })

    return () => sock.disconnect()
  }, [token, handleNotification, bumpUnread])

  // poll unread count every 30s (covers serverless deployments + missed socket events)
  useEffect(() => {
    if (!token) { setUnreadCount(0); return }
    refreshUnread()
    const id = setInterval(refreshUnread, 30000)
    return () => clearInterval(id)
  }, [token, refreshUnread])

  // entering the chat page clears chat badges (backend marks them read on history load)
  useEffect(() => {
    if (!user) return
    const check = () => {
      if (window.location.pathname === '/User/Chat') refreshUnread()
    }
    window.addEventListener('popstate', check)
    return () => window.removeEventListener('popstate', check)
  }, [user, refreshUnread])

  return (
    <NotificationCtx.Provider value={{ unreadCount, refreshUnread, loadNotifications, markAllRead }}>
      {children}
    </NotificationCtx.Provider>
  )
}

export const useNotifications = () => useContext(NotificationCtx)
