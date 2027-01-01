/**
 * Notifications.jsx — user notification center (bell icon page).
 * Lists chat-support, withdrawal-status and feedback notifications.
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

const fmt = (d) =>
  new Date(d).toLocaleString('en-PK', {
    day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', hour12:true,
  })

const TYPE_META = {
  chat:     { icon: 'bi-chat-dots-fill',    color: '#39ff14', label: 'Support Chat' },
  withdraw: { icon: 'bi-cash-stack',        color: '#ffd700', label: 'Withdrawal'   },
  feedback: { icon: 'bi-pencil-square',      color: '#ffa500', label: 'Feedback'    },
}

export default function Notifications() {
  const navigate  = useNavigate()
  const { user, token, loading } = useAuth()
  const { loadNotifications, markAllRead } = useNotifications()

  const [items, setItems]     = useState([])
  const [busy,  setBusy]      = useState(true)

  useEffect(() => {
    if (loading) return
    if (!user || !token) navigate('/User/Login', { replace: true })
  }, [loading]) // eslint-disable-line

  useEffect(() => {
    if (!token) return
    setBusy(true)
    loadNotifications()
      .then(({ notifications }) => setItems(notifications))
      .finally(() => setBusy(false))
  }, [token]) // eslint-disable-line

  const handleMarkAll = async () => {
    await markAllRead()
    setItems(prev => prev.map(n => ({ ...n, read: true })))
    toast.success('All notifications marked as read ✓')
  }

  const unread = items.filter(n => !n.read).length

  return (
    <main className="wdm-page">
      <div className="wdm-topbar">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left" />
        </button>
        <span className="wd-title">Notifications</span>
        <div style={{ width:32 }} />
      </div>

      <div className="wdm-tab-body">
        <div className="notif-header-row">
          <span style={{ color:'#888', fontSize:12 }}>
            {unread > 0 ? `${unread} unread` : 'All caught up'}
          </span>
          <button className="notif-mark-read" onClick={handleMarkAll} disabled={busy || unread === 0}>
            <i className="bi bi-check2-all" /> Mark all read
          </button>
        </div>

        {busy ? (
          <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}>
            <i className="bi bi-arrow-repeat adm-spin" style={{ fontSize:30, color:'#39ff14' }} />
          </div>
        ) : items.length === 0 ? (
          <div className="wdm-empty">
            <i className="bi bi-bell-slash-fill" style={{ fontSize:52, color:'#222', display:'block', marginBottom:14 }} />
            <div style={{ color:'#555', fontSize:13 }}>No notifications yet</div>
            <div style={{ color:'#333', fontSize:11, marginTop:6 }}>
              Support chat replies, withdrawal updates and feedback reviews appear here.
            </div>
          </div>
        ) : (
          <div className="notif-list">
            {items.map(n => {
              const meta = TYPE_META[n.type] || { icon: 'bi-bell-fill', color: '#5bc8f5', label: 'Notice' }
              return (
                <div key={n._id} className={`notif-card${n.read ? '' : ' unread'}`}>
                  <div className="notif-icon" style={{ color: meta.color }}>
                    <i className={`bi ${meta.icon}`} />
                  </div>
                  <div className="notif-body">
                    <div className="notif-title">
                      {n.title || meta.label}
                      {!n.read && <span className="notif-unread-dot" />}
                    </div>
                    <div className="notif-text">{n.message}</div>
                    <div className="notif-time">{fmt(n.createdAt)}</div>
                  </div>
                  {n.type === 'chat' && (
                    <button className="notif-open-btn" onClick={() => navigate('/User/Chat')}>
                      <i className="bi bi-chat-dots" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
