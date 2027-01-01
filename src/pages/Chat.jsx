/**
 * Chat.jsx — WhatsApp-style support chat for users
 * Text | Image | Voice recording
 * Real-time via Socket.io
 * Online/offline admin status
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { io as socketIO } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('en-PK', { hour:'2-digit', minute:'2-digit', hour12:true })

const fmtDay = (d) => {
  const now = new Date(); const msg = new Date(d)
  const diff = Math.floor((now - msg) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return msg.toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })
}

export default function Chat() {
  const navigate = useNavigate()
  const { user, token, loading } = useAuth()

  const [messages,     setMessages]     = useState([])
  const [text,         setText]         = useState('')
  const [sending,      setSending]      = useState(false)
  const [loadingMsgs,  setLoadingMsgs]  = useState(true)
  const [adminOnline,  setAdminOnline]  = useState(false)
  const [recording,    setRecording]    = useState(false)
  const [recSecs,      setRecSecs]      = useState(0)

  const socketRef    = useRef(null)
  const bottomRef    = useRef(null)
  const fileRef      = useRef(null)
  const mediaRef     = useRef(null)   // MediaRecorder
  const chunksRef    = useRef([])
  const timerRef     = useRef(null)
  const didLoad      = useRef(false)

  // redirect if not logged in
  useEffect(() => {
    if (loading) return
    if (!user || !token) navigate('/User/Login', { replace: true })
  }, [loading]) // eslint-disable-line

  // load history
  const loadMessages = useCallback(async () => {
    if (!token) return
    setLoadingMsgs(true)
    try {
      const res  = await fetch(`${API}/api/chat/messages?limit=60`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setMessages(data.messages || [])
    } catch { toast.error('Failed to load messages') }
    finally { setLoadingMsgs(false) }
  }, [token])

  useEffect(() => {
    if (!token || didLoad.current) return
    didLoad.current = true
    loadMessages()
  }, [loadMessages, token])

  // scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // socket
  useEffect(() => {
    if (!token) return
    const sock = socketIO(API, { auth: { token }, transports: ['websocket'] })
    socketRef.current = sock

    sock.on('connect', () => {
      sock.emit('chat:isOnline', { userId: 'admin' })
    })

    sock.on('chat:newMessage', ({ message }) => {
      setMessages(prev => {
        if (prev.find(m => m._id === message._id)) return prev
        return [...prev, message]
      })
    })

    sock.on('chat:readByAdmin', () => {
      setMessages(prev => prev.map(m =>
        m.sender === 'user' ? { ...m, readByAdmin: true } : m
      ))
    })

    sock.on('chat:onlineStatus', ({ userId, online }) => {
      if (userId === 'admin' || userId === 'ADMIN') setAdminOnline(online)
    })

    // admin connected → check again
    sock.on('chat:userOnline', ({ userId }) => {
      if (String(userId).toLowerCase().includes('admin')) setAdminOnline(true)
    })

    return () => sock.disconnect()
  }, [token]) // eslint-disable-line

  // ── send text ──
  const sendText = async () => {
    const msg = text.trim()
    if (!msg || sending) return
    setSending(true)
    try {
      const res = await fetch(`${API}/api/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: 'text', text: msg }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(prev => [...prev, data.message])
      setText('')
    } catch (err) { toast.error(err.message || 'Send failed') }
    finally { setSending(false) }
  }

  // ── send image ──
  const sendImage = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return }
    setSending(true)
    try {
      const b64 = await fileToBase64(file)
      const res = await fetch(`${API}/api/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: 'image', fileDataUrl: b64 }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(prev => [...prev, data.message])
    } catch (err) { toast.error(err.message || 'Upload failed') }
    finally { setSending(false) }
  }

  // ── voice recording ──
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunksRef.current = []
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRef.current = mr
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        if (blob.size > 10 * 1024 * 1024) { toast.error('Voice message too large (max 10 MB)'); return }
        setSending(true)
        try {
          const b64 = await blobToBase64(blob)
          const res = await fetch(`${API}/api/chat/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ type: 'voice', fileDataUrl: b64 }),
          })
          const data = await res.json()
          if (!data.success) throw new Error(data.message)
          setMessages(prev => [...prev, data.message])
        } catch (err) { toast.error(err.message || 'Upload failed') }
        finally { setSending(false) }
      }
      mr.start()
      setRecording(true)
      setRecSecs(0)
      timerRef.current = setInterval(() => setRecSecs(s => s + 1), 1000)
    } catch { toast.error('Microphone permission denied') }
  }

  const stopRecording = () => {
    mediaRef.current?.stop()
    clearInterval(timerRef.current)
    setRecording(false)
    setRecSecs(0)
  }

  const cancelRecording = () => {
    mediaRef.current?.stream?.getTracks().forEach(t => t.stop())
    mediaRef.current = null
    chunksRef.current = []
    clearInterval(timerRef.current)
    setRecording(false)
    setRecSecs(0)
  }

  if (loading || !user) return null

  // group messages by day
  const grouped = []
  let lastDay = ''
  messages.forEach(m => {
    const day = fmtDay(m.createdAt)
    if (day !== lastDay) { grouped.push({ type:'divider', day }); lastDay = day }
    grouped.push({ type:'msg', m })
  })

  return (
    <main className="chat-page">
      {/* ── Header ── */}
      <div className="chat-header">
        <button className="wd-back-btn" onClick={() => navigate(-1)}>
          <i className="bi bi-chevron-left" />
        </button>
        <div className="chat-header-info">
          <div className="chat-avatar">
            <span style={{ fontSize:20 }}>🛡️</span>
          </div>
          <div>
            <div className="chat-header-name">As777 Support</div>
            <div className={`chat-header-status ${adminOnline ? 'online' : 'offline'}`}>
              <span className="chat-status-dot" />
              {adminOnline ? 'Online' : 'Offline'}
            </div>
          </div>
        </div>
        <button className="wd-back-btn" style={{ opacity:0 }} disabled><i className="bi bi-three-dots-vertical" /></button>
      </div>

      {/* ── Messages ── */}
      <div className="chat-body">
        {loadingMsgs ? (
          <div className="chat-loading"><i className="bi bi-arrow-repeat adm-spin" /></div>
        ) : grouped.length === 0 ? (
          <div className="chat-empty">
            <div style={{ fontSize:48 }}>💬</div>
            <div>No messages yet</div>
            <div style={{ fontSize:12, color:'#555', marginTop:4 }}>Say hi to As777 Support!</div>
          </div>
        ) : (
          grouped.map((item, idx) => {
            if (item.type === 'divider') return (
              <div key={idx} className="chat-day-divider"><span>{item.day}</span></div>
            )
            const { m } = item
            const mine = m.sender === 'user'
            return (
              <div key={m._id || idx} className={`chat-bubble-row ${mine ? 'mine' : 'theirs'}`}>
                {!mine && (
                  <div className="chat-avatar-small">🛡️</div>
                )}
                <div className={`chat-bubble ${mine ? 'bubble-mine' : 'bubble-theirs'}`}>
                  {m.type === 'text' && <p className="chat-bubble-text">{m.text}</p>}
                  {m.type === 'image' && (
                    <img src={m.fileUrl} alt="img" className="chat-bubble-img"
                      onClick={() => window.open(m.fileUrl, '_blank')} />
                  )}
                  {m.type === 'voice' && (
                    <audio controls src={m.fileUrl} className="chat-bubble-audio" />
                  )}
                  <div className="chat-bubble-meta">
                    <span>{fmtTime(m.createdAt)}</span>
                    {mine && (
                      <span className="chat-tick">
                        {m.readByAdmin
                          ? <><i className="bi bi-check2" /><i className="bi bi-check2" style={{ marginLeft:-5, color:'#39ff14' }} /></>
                          : <i className="bi bi-check2" />
                        }
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ── */}
      <div className="chat-input-bar">
        {recording ? (
          <div className="chat-recording-bar">
            <button className="chat-rec-cancel" onClick={cancelRecording}>
              <i className="bi bi-trash-fill" />
            </button>
            <div className="chat-rec-info">
              <span className="chat-rec-dot" />
              Recording {String(Math.floor(recSecs/60)).padStart(2,'0')}:{String(recSecs%60).padStart(2,'0')}
            </div>
            <button className="chat-rec-stop" onClick={stopRecording} disabled={sending}>
              {sending ? <i className="bi bi-arrow-repeat adm-spin" /> : <i className="bi bi-send-fill" />}
            </button>
          </div>
        ) : (
          <>
            {/* image pick */}
            <button className="chat-attach-btn" onClick={() => fileRef.current?.click()} disabled={sending}>
              <i className="bi bi-image-fill" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
              onChange={e => { if (e.target.files[0]) sendImage(e.target.files[0]); e.target.value='' }} />

            <input
              className="chat-input"
              placeholder="Message…"
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendText())}
              disabled={sending}
            />

            {text.trim() ? (
              <button className="chat-send-btn" onClick={sendText} disabled={sending}>
                {sending ? <i className="bi bi-arrow-repeat adm-spin" /> : <i className="bi bi-send-fill" />}
              </button>
            ) : (
              <button className="chat-mic-btn" onMouseDown={startRecording} disabled={sending}>
                <i className="bi bi-mic-fill" />
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}

/* ── helpers ── */
function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload  = () => res(r.result)
    r.onerror = rej
    r.readAsDataURL(file)
  })
}

function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload  = () => res(r.result)
    r.onerror = rej
    r.readAsDataURL(blob)
  })
}
