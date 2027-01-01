/**
 * Chat.jsx — WhatsApp-style support chat (user side)
 * Features: text · image · voice recording
 *           typing indicator · recording indicator
 *           admin online/offline · double-tick read receipts
 *           in-app + browser push notifications
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { io as socketIO } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const NOTIF_KEY = 'as777_notif_granted'

const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('en-PK', { hour:'2-digit', minute:'2-digit', hour12:true })

const fmtDay = (d) => {
  const now = new Date(); const msg = new Date(d)
  const diff = Math.floor((now - msg) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return msg.toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })
}

// ── browser notification helper ──
async function requestNotifPermission() {
  if (!('Notification' in window)) return
  if (Notification.permission === 'default') {
    await Notification.requestPermission()
  }
  localStorage.setItem(NOTIF_KEY, Notification.permission)
}

function showBrowserNotif(title, body) {
  if (Notification.permission !== 'granted') return
  if (document.visibilityState === 'visible') return // only when tab hidden
  try {
    new Notification(title, {
      body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'as777-chat',
    })
  } catch {}
}

export default function Chat() {
  const navigate = useNavigate()
  const { user, token, loading } = useAuth()

  const [messages,      setMessages]      = useState([])
  const [text,          setText]          = useState('')
  const [sending,       setSending]       = useState(false)
  const [loadingMsgs,   setLoadingMsgs]   = useState(true)
  const [adminOnline,   setAdminOnline]   = useState(false)
  const [socketAlive,   setSocketAlive]   = useState(false)
  const [adminTyping,   setAdminTyping]   = useState(false)
  const [adminRecording,setAdminRecording]= useState(false)
  const [recording,     setRecording]     = useState(false)
  const [recSecs,       setRecSecs]       = useState(0)

  const socketRef  = useRef(null)
  const bottomRef  = useRef(null)
  const fileRef    = useRef(null)
  const mediaRef   = useRef(null)
  const chunksRef  = useRef([])
  const timerRef   = useRef(null)
  const typingTimer= useRef(null)
  const didLoad    = useRef(false)

  useEffect(() => {
    if (loading) return
    if (!user || !token) navigate('/User/Login', { replace: true })
    else requestNotifPermission()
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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages, adminTyping, adminRecording])

  // socket — websocket with polling fallback (some hosts block raw websockets)
  useEffect(() => {
    if (!token) return
    const sock = socketIO(API, { auth:{ token }, transports:['websocket','polling'] })
    socketRef.current = sock

    sock.on('chat:adminStatus', ({ online }) => setAdminOnline(online))

    sock.on('chat:onlineList', ({ onlineIds }) => {
      // onlineList gives all online userIds — we check socket role via adminStatus event
    })

    sock.on('chat:newMessage', ({ message }) => {
      if (!message) return
      setMessages(prev => {
        if (prev.find(m => m._id === message._id)) return prev
        return [...prev, message]
      })
      if (message.sender === 'admin') {
        const body = message.type === 'text' ? message.text
                   : message.type === 'image' ? '📷 Photo'
                   : '🎤 Voice message'
        showBrowserNotif('As777 Support', body)
        // in-app toast only if tab is not visible
        if (document.visibilityState !== 'visible') {
          toast(`💬 ${body}`, { icon:'🛡️', duration:4000 })
        }
      }
    })

    sock.on('chat:readByAdmin', () => {
      setMessages(prev => prev.map(m =>
        m.sender === 'user' ? { ...m, readByAdmin:true } : m
      ))
    })

    sock.on('chat:adminTyping',    ({ typing })    => setAdminTyping(typing))
    sock.on('chat:adminRecording', ({ recording }) => setAdminRecording(recording))

    sock.on('connect_error', () => setSocketAlive(false))
    sock.on('connect',       () => setSocketAlive(true))

    return () => sock.disconnect()
  }, [token]) // eslint-disable-line

  // REST fallback for admin online/offline — polled every 20s.
  // Covers serverless deployments where the socket cannot stay connected.
  useEffect(() => {
    if (!token) return
    let alive = true
    const check = async () => {
      try {
        const res  = await fetch(`${API}/api/chat/admin-status`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (alive && data.success) setAdminOnline(!!data.online)
      } catch {}
    }
    check()
    const id = setInterval(check, 20000)
    return () => { alive = false; clearInterval(id) }
  }, [token]) // eslint-disable-line

  // emit typing
  const handleTextChange = (e) => {
    setText(e.target.value)
    socketRef.current?.emit('chat:typing', { typing: true })
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('chat:typing', { typing: false })
    }, 1500)
  }

  // ── send text ──
  const sendText = async () => {
    const msg = text.trim()
    if (!msg || sending) return
    clearTimeout(typingTimer.current)
    socketRef.current?.emit('chat:typing', { typing:false })
    setSending(true)
    try {
      const res = await fetch(`${API}/api/chat/send`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
        body: JSON.stringify({ type:'text', text:msg }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(prev => [...prev, data.message])
      setText('')
    } catch (err) { toast.error(err.message || 'Send failed') }
    finally { setSending(false) }
  }

  // ── send image — compress into the upload budget before sending ──
  const sendImage = async (file) => {
    if (!file) return
    if (file.size > 15 * 1024 * 1024) { toast.error('Image must be under 15 MB'); return }
    setSending(true)
    try {
      let b64
      try {
        b64 = await compressImage(file, 1280, 0.75)
      } catch (cerr) {
        toast.error(cerr.message || 'Image too large — please send a smaller screenshot')
        return
      }
      const res = await fetch(`${API}/api/chat/send`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
        body: JSON.stringify({ type:'image', fileDataUrl:b64 }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        throw new Error(res.status === 413
          ? 'Image too large — please send a smaller screenshot'
          : (data.message || `Upload failed (${res.status})`))
      }
      setMessages(prev => [...prev, data.message])
    } catch (err) { toast.error(err.message || 'Upload failed') }
    finally { setSending(false) }
  }

  // ── voice recording ──
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true })
      chunksRef.current = []
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus' : 'audio/webm'
      const mr = new MediaRecorder(stream, { mimeType })
      mediaRef.current = mr
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        clearInterval(timerRef.current)
        const blob = new Blob(chunksRef.current, { type: mimeType })
        setSending(true)
        socketRef.current?.emit('chat:recording', { recording:false })
        try {
          const b64 = await blobToBase64(blob)
          if (b64.length > UPLOAD_BUDGET_CHARS) {
            toast.error('Voice message too long — please record a shorter note')
            return
          }
          const res = await fetch(`${API}/api/chat/send`, {
            method:'POST',
            headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
            body: JSON.stringify({ type:'voice', fileDataUrl:b64 }),
          })
          const data = await res.json().catch(() => ({}))
          if (!res.ok || !data.success) {
            throw new Error(res.status === 413
              ? 'Voice message too long — please record a shorter note'
              : (data.message || `Upload failed (${res.status})`))
          }
          setMessages(prev => [...prev, data.message])
        } catch (err) { toast.error(err.message || 'Upload failed') }
        finally { setSending(false) }
      }
      mr.start()
      setRecording(true); setRecSecs(0)
      socketRef.current?.emit('chat:recording', { recording:true })
      timerRef.current = setInterval(() => {
        setRecSecs(s => {
          // auto-stop at 2 minutes so the payload always fits upload limits
          if (s + 1 >= 120) { stopRecording() }
          return s + 1
        })
      }, 1000)
    } catch { toast.error('Microphone permission denied') }
  }

  const stopRecording = () => {
    mediaRef.current?.stop()
    clearInterval(timerRef.current)
    setRecording(false); setRecSecs(0)
  }

  const cancelRecording = () => {
    if (mediaRef.current) {
      mediaRef.current.ondataavailable = null
      mediaRef.current.onstop = null
      mediaRef.current.stop()
      mediaRef.current.stream?.getTracks().forEach(t => t.stop())
      mediaRef.current = null
    }
    chunksRef.current = []
    clearInterval(timerRef.current)
    setRecording(false); setRecSecs(0)
    socketRef.current?.emit('chat:recording', { recording:false })
  }

  if (loading || !user) return null

  // group by day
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
            {adminOnline && <span className="chat-avatar-online-dot" />}
          </div>
          <div>
            <div className="chat-header-name">As777 Support</div>
            <div className={`chat-header-status ${adminOnline ? 'online' : 'offline'}`}>
              <span className="chat-status-dot" />
              {adminRecording ? '🎤 Recording…'
               : adminTyping  ? 'Typing…'
               : adminOnline  ? 'Online'
               : socketAlive  ? 'Offline'
               : 'Connecting…'}
            </div>
          </div>
        </div>
        <div style={{ width:32 }} />
      </div>

      {/* ── Messages ── */}
      <div className="chat-body">
        {loadingMsgs ? (
          <div className="chat-loading"><i className="bi bi-arrow-repeat adm-spin" /></div>
        ) : grouped.length === 0 ? (
          <div className="chat-empty">
            <div style={{ fontSize:48 }}>💬</div>
            <div style={{ color:'#888' }}>No messages yet</div>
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
              <div key={m._id || idx} className={`chat-bubble-row ${mine?'mine':'theirs'}`}>
                {!mine && <div className="chat-avatar-small">🛡️</div>}
                <div className={`chat-bubble ${mine?'bubble-mine':'bubble-theirs'}`}>
                  {m.type === 'text'  && <p className="chat-bubble-text">{m.text}</p>}
                  {m.type === 'image' && (
                    <img src={m.fileUrl} alt="img" className="chat-bubble-img"
                      onClick={() => window.open(m.fileUrl,'_blank')} />
                  )}
                  {m.type === 'voice' && (
                    <audio controls src={m.fileUrl} className="chat-bubble-audio" />
                  )}
                  <div className="chat-bubble-meta">
                    <span>{fmtTime(m.createdAt)}</span>
                    {mine && (
                      <span className="chat-tick">
                        {m.readByAdmin
                          ? <><i className="bi bi-check2-all" style={{ color:'#39ff14' }} /></>
                          : <i className="bi bi-check2" />}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}

        {/* Admin typing bubble */}
        {(adminTyping || adminRecording) && (
          <div className="chat-bubble-row theirs">
            <div className="chat-avatar-small">🛡️</div>
            <div className="chat-bubble bubble-theirs chat-typing-bubble">
              {adminRecording
                ? <><span className="chat-rec-dot" style={{ width:8,height:8 }} /> <span style={{ fontSize:12, color:'#aaa' }}>Recording…</span></>
                : <><span className="chat-dot" /><span className="chat-dot" /><span className="chat-dot" /></>
              }
            </div>
          </div>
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
              {String(Math.floor(recSecs/60)).padStart(2,'0')}:{String(recSecs%60).padStart(2,'0')}
            </div>
            <button className="chat-rec-stop" onClick={stopRecording} disabled={sending}>
              {sending ? <i className="bi bi-arrow-repeat adm-spin" /> : <i className="bi bi-send-fill" />}
            </button>
          </div>
        ) : (
          <>
            <button className="chat-attach-btn" onClick={() => fileRef.current?.click()} disabled={sending}>
              <i className="bi bi-image-fill" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
              onChange={e => { if (e.target.files[0]) sendImage(e.target.files[0]); e.target.value='' }} />
            <input
              className="chat-input"
              placeholder="Message…"
              value={text}
              onChange={handleTextChange}
              onKeyDown={e => e.key==='Enter' && !e.shiftKey && (e.preventDefault(), sendText())}
              disabled={sending}
            />
            {text.trim()
              ? <button className="chat-send-btn" onClick={sendText} disabled={sending}>
                  {sending ? <i className="bi bi-arrow-repeat adm-spin" /> : <i className="bi bi-send-fill" />}
                </button>
              : <button className="chat-mic-btn" onClick={startRecording} disabled={sending}>
                  <i className="bi bi-mic-fill" />
                </button>
            }
          </>
        )}
      </div>
    </main>
  )
}

/* ── helpers ── */
function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result); r.onerror = rej
    r.readAsDataURL(blob)
  })
}

// Compress an image to a byte budget so the request body stays well below
// host caps (~4.5 MB on serverless → bare 413 otherwise).
// Steps down width + quality until the data URL fits.
const UPLOAD_BUDGET_CHARS = 2_800_000   // ≈ 2.8 MB base64 ≈ 2 MB binary

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })
}

async function compressImage(file, maxW = 1280, quality = 0.75) {
  // HEIC/unknown canvas failures → fall back to the raw file (backend still guards size)
  try {
    const img = new Image()
    const url = URL.createObjectURL(file)
    const loaded = await new Promise((res, rej) => {
      img.onload = res; img.onerror = rej; img.src = url
    })
    URL.revokeObjectURL(url)
    if (!loaded) throw new Error('load failed')

    let w = Math.min(maxW, img.width)
    let q = quality
    for (let step = 0; step < 6; step++) {
      const ratio = Math.min(1, w / img.width)
      const canvas = document.createElement('canvas')
      canvas.width  = Math.round(img.width  * ratio)
      canvas.height = Math.round(img.height * ratio)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', q)
      if (dataUrl.length <= UPLOAD_BUDGET_CHARS) return dataUrl
      w = Math.round(w * 0.75)
      q = Math.max(0.4, q - 0.1)
    }
    throw new Error('could not compress enough')
  } catch {
    const raw = await fileToDataUrl(file)
    if (raw.length > UPLOAD_BUDGET_CHARS) {
      throw new Error('Image too large — please send a smaller screenshot')
    }
    return raw
  }
}
