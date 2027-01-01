/**
 * AdminChat.jsx — WhatsApp-style support inbox for admins
 * Left: list of user conversations | Right: active chat
 * Real-time via Socket.io
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { io as socketIO } from 'socket.io-client'

const API  = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TKEY = 'as777_admin_token'

const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('en-PK', { hour:'2-digit', minute:'2-digit', hour12:true })

const fmtDay = (d) => {
  const now = new Date(); const msg = new Date(d)
  const diff = Math.floor((now - msg) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return msg.toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })
}

export default function AdminChat() {
  const { authFetch } = useOutletContext()
  const token = localStorage.getItem(TKEY)

  const [rooms,       setRooms]       = useState([])
  const [activeRoom,  setActiveRoom]  = useState(null)   // { userId, username }
  const [messages,    setMessages]    = useState([])
  const [text,        setText]        = useState('')
  const [sending,     setSending]     = useState(false)
  const [loadingRooms,setLoadingRooms]= useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [onlineIds,   setOnlineIds]   = useState(new Set())
  const [recording,   setRecording]   = useState(false)
  const [recSecs,     setRecSecs]     = useState(0)
  const [search,      setSearch]      = useState('')

  const socketRef  = useRef(null)
  const bottomRef  = useRef(null)
  const fileRef    = useRef(null)
  const mediaRef   = useRef(null)
  const chunksRef  = useRef([])
  const timerRef   = useRef(null)
  const activeRef  = useRef(null)   // keep activeRoom accessible in socket callbacks

  activeRef.current = activeRoom

  // load rooms
  const loadRooms = useCallback(async () => {
    setLoadingRooms(true)
    try {
      const res  = await authFetch('/api/chat/admin/rooms')
      const data = await res.json()
      setRooms(data.rooms || [])
    } catch { toast.error('Failed to load chats') }
    finally { setLoadingRooms(false) }
  }, [authFetch])

  useEffect(() => { loadRooms() }, [loadRooms])

  // load messages for active room
  const loadMessages = useCallback(async (userId) => {
    setLoadingMsgs(true)
    try {
      const res  = await authFetch(`/api/chat/admin/messages/${userId}?limit=60`)
      const data = await res.json()
      setMessages(data.messages || [])
      // clear unread for this room locally
      setRooms(prev => prev.map(r => r.userId.toString() === userId.toString() ? { ...r, unread:0 } : r))
    } catch { toast.error('Failed to load messages') }
    finally { setLoadingMsgs(false) }
  }, [authFetch])

  const openRoom = (room) => {
    setActiveRoom({ userId: room.userId, username: room.user?.username || 'Unknown' })
    loadMessages(room.userId)
    setText('')
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // socket
  useEffect(() => {
    if (!token) return
    const sock = socketIO(API, { auth: { token }, transports: ['websocket'] })
    socketRef.current = sock

    sock.on('chat:newMessage', ({ roomUserId, roomUsername, message }) => {
      const uid = String(roomUserId)
      // if this room is open, append to messages
      if (activeRef.current && String(activeRef.current.userId) === uid) {
        setMessages(prev => {
          if (prev.find(m => m._id === message._id)) return prev
          return [...prev, message]
        })
        // mark read
        authFetch(`/api/chat/admin/messages/${uid}?limit=0`).catch(() => {})
        // update unread in list
        setRooms(prev => prev.map(r => r.userId.toString() === uid ? { ...r, unread:0, lastMsg: message } : r))
      } else {
        // bump unread count for that room (or add new room)
        setRooms(prev => {
          const exists = prev.find(r => r.userId.toString() === uid)
          if (exists) {
            return prev.map(r => r.userId.toString() === uid
              ? { ...r, unread: (r.unread||0)+1, lastMsg: message }
              : r)
          }
          return [{ userId: roomUserId, user:{ username: roomUsername||'User' }, unread:1, lastMsg: message }, ...prev]
        })
      }
    })

    sock.on('chat:userOnline', ({ userId }) => {
      setOnlineIds(prev => new Set([...prev, String(userId)]))
    })
    sock.on('chat:userOffline', ({ userId }) => {
      setOnlineIds(prev => { const s=new Set(prev); s.delete(String(userId)); return s })
    })
    sock.on('chat:onlineList', ({ onlineIds }) => {
      setOnlineIds(new Set((onlineIds || []).map(String)))
    })

    return () => sock.disconnect()
  }, [token]) // eslint-disable-line

  // send text
  const sendText = async () => {
    if (!text.trim() || !activeRoom || sending) return
    setSending(true)
    try {
      const res = await authFetch(`/api/chat/admin/send/${activeRoom.userId}`, {
        method: 'POST',
        body: JSON.stringify({ type:'text', text: text.trim() }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(prev => [...prev, data.message])
      setText('')
    } catch (err) { toast.error(err.message || 'Send failed') }
    finally { setSending(false) }
  }

  // send image
  const sendImage = async (file) => {
    if (!file || !activeRoom) return
    if (file.size > 5*1024*1024) { toast.error('Image must be under 5 MB'); return }
    setSending(true)
    try {
      const b64 = await fileToBase64(file)
      const res = await authFetch(`/api/chat/admin/send/${activeRoom.userId}`, {
        method: 'POST',
        body: JSON.stringify({ type:'image', fileDataUrl: b64 }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(prev => [...prev, data.message])
    } catch (err) { toast.error(err.message || 'Upload failed') }
    finally { setSending(false) }
  }

  // voice
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunksRef.current = []
      const mr = new MediaRecorder(stream, { mimeType:'audio/webm' })
      mediaRef.current = mr
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(chunksRef.current, { type:'audio/webm' })
        if (!activeRoom) return
        setSending(true)
        try {
          const b64 = await blobToBase64(blob)
          const res = await authFetch(`/api/chat/admin/send/${activeRoom.userId}`, {
            method: 'POST',
            body: JSON.stringify({ type:'voice', fileDataUrl: b64 }),
          })
          const data = await res.json()
          if (!data.success) throw new Error(data.message)
          setMessages(prev => [...prev, data.message])
        } catch (err) { toast.error(err.message || 'Upload failed') }
        finally { setSending(false) }
      }
      mr.start()
      setRecording(true); setRecSecs(0)
      timerRef.current = setInterval(() => setRecSecs(s => s+1), 1000)
    } catch { toast.error('Microphone permission denied') }
  }
  const stopRecording = () => { mediaRef.current?.stop(); clearInterval(timerRef.current); setRecording(false); setRecSecs(0) }
  const cancelRecording = () => {
    mediaRef.current?.stream?.getTracks().forEach(t => t.stop())
    mediaRef.current = null; chunksRef.current = []
    clearInterval(timerRef.current); setRecording(false); setRecSecs(0)
  }

  const filteredRooms = rooms.filter(r =>
    !search || r.user?.username?.toLowerCase().includes(search.toLowerCase())
  )

  // group messages
  const grouped = []
  let lastDay = ''
  messages.forEach(m => {
    const day = fmtDay(m.createdAt)
    if (day !== lastDay) { grouped.push({ type:'divider', day }); lastDay = day }
    grouped.push({ type:'msg', m })
  })

  const totalUnread = rooms.reduce((s, r) => s + (r.unread||0), 0)

  return (
    <div className="adm-chat-shell">

      {/* ── Rooms list ── */}
      <div className="adm-chat-sidebar">
        <div className="adm-chat-sidebar-header">
          <span style={{ fontWeight:800, fontSize:16, color:'#fff', display:'flex', alignItems:'center', gap:8 }}>
            <i className="bi bi-chat-dots-fill" style={{ color:'#39ff14' }}></i>
            Support Chat
            {totalUnread > 0 && <span className="adm-badge adm-badge-yellow" style={{ fontSize:11 }}>{totalUnread}</span>}
          </span>
          <button className="adm-refresh-btn" style={{ padding:'5px 10px', fontSize:12 }} onClick={loadRooms}>
            <i className="bi bi-arrow-clockwise"></i>
          </button>
        </div>

        <div style={{ padding:'8px 12px' }}>
          <div className="adm-field" style={{ marginBottom:0 }}>
            <i className="bi bi-search adm-field-icon"></i>
            <input className="adm-input" placeholder="Search users…" value={search}
              onChange={e => setSearch(e.target.value)} style={{ padding:'8px 4px' }} />
          </div>
        </div>

        <div className="adm-chat-rooms">
          {loadingRooms
            ? <div className="adm-loading" style={{ paddingTop:40 }}><i className="bi bi-arrow-repeat adm-spin"></i></div>
            : filteredRooms.length === 0
              ? <div className="adm-empty" style={{ paddingTop:40 }}><i className="bi bi-inbox"></i><span>No chats</span></div>
              : filteredRooms.map(room => {
                  const uid      = String(room.userId)
                  const online   = onlineIds.has(uid)
                  const isActive = activeRoom && String(activeRoom.userId) === uid
                  const lastMsg  = room.lastMsg
                  return (
                    <div key={uid} className={`adm-chat-room-row${isActive?' active':''}`} onClick={() => openRoom(room)}>
                      <div className="adm-chat-room-avatar">
                        <i className="bi bi-person-fill"></i>
                        {online && <span className="adm-chat-online-dot" />}
                      </div>
                      <div className="adm-chat-room-info">
                        <div className="adm-chat-room-name">
                          {room.user?.username || 'Unknown'}
                          {online && <span style={{ fontSize:10, color:'#39ff14', marginLeft:4 }}>● online</span>}
                        </div>
                        <div className="adm-chat-room-last">
                          {lastMsg?.type === 'text'  ? lastMsg.text?.slice(0,32)+'…'
                           : lastMsg?.type === 'image' ? '📷 Photo'
                           : lastMsg?.type === 'voice' ? '🎤 Voice'
                           : 'No messages'}
                        </div>
                      </div>
                      <div className="adm-chat-room-right">
                        {lastMsg && <div className="adm-chat-room-time">{fmtTime(lastMsg.createdAt)}</div>}
                        {room.unread > 0 && <span className="adm-chat-unread-badge">{room.unread}</span>}
                      </div>
                    </div>
                  )
                })
          }
        </div>
      </div>

      {/* ── Active chat ── */}
      <div className="adm-chat-main">
        {!activeRoom ? (
          <div className="adm-chat-placeholder">
            <i className="bi bi-chat-dots" style={{ fontSize:60, color:'#1e1e1e' }}></i>
            <div style={{ color:'#333', marginTop:16 }}>Select a conversation</div>
          </div>
        ) : (
          <>
            {/* chat header */}
            <div className="adm-chat-header">
              <div className="adm-chat-header-avatar">
                <i className="bi bi-person-fill"></i>
                {onlineIds.has(String(activeRoom.userId)) && <span className="adm-chat-online-dot" />}
              </div>
              <div>
                <div style={{ fontWeight:800, fontSize:15, color:'#fff' }}>{activeRoom.username}</div>
                <div style={{ fontSize:12 }} className={onlineIds.has(String(activeRoom.userId)) ? 'chat-header-status online' : 'chat-header-status offline'}>
                  <span className="chat-status-dot" />
                  {onlineIds.has(String(activeRoom.userId)) ? 'Online' : 'Offline'}
                </div>
              </div>
            </div>

            {/* messages */}
            <div className="adm-chat-body">
              {loadingMsgs
                ? <div className="adm-loading" style={{ paddingTop:60 }}><i className="bi bi-arrow-repeat adm-spin"></i></div>
                : grouped.map((item, idx) => {
                    if (item.type === 'divider') return (
                      <div key={idx} className="chat-day-divider"><span>{item.day}</span></div>
                    )
                    const { m } = item
                    const mine = m.sender === 'admin'
                    return (
                      <div key={m._id || idx} className={`chat-bubble-row ${mine ? 'mine' : 'theirs'}`}>
                        {!mine && <div className="chat-avatar-small" style={{ fontSize:14 }}>👤</div>}
                        <div className={`chat-bubble ${mine ? 'bubble-mine' : 'bubble-theirs'}`}>
                          {m.type === 'text'  && <p className="chat-bubble-text">{m.text}</p>}
                          {m.type === 'image' && <img src={m.fileUrl} alt="img" className="chat-bubble-img" onClick={() => window.open(m.fileUrl,'_blank')} />}
                          {m.type === 'voice' && <audio controls src={m.fileUrl} className="chat-bubble-audio" />}
                          <div className="chat-bubble-meta">
                            <span>{fmtTime(m.createdAt)}</span>
                            {mine && (
                              <span className="chat-tick">
                                {m.readByUser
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
              }
              <div ref={bottomRef} />
            </div>

            {/* input bar */}
            <div className="chat-input-bar" style={{ background:'#0d0d0d', borderTop:'1px solid #39ff1420' }}>
              {recording ? (
                <div className="chat-recording-bar">
                  <button className="chat-rec-cancel" onClick={cancelRecording}><i className="bi bi-trash-fill" /></button>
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
                  <input className="chat-input" placeholder="Type a message…"
                    value={text} onChange={e => setText(e.target.value)}
                    onKeyDown={e => e.key==='Enter' && !e.shiftKey && (e.preventDefault(), sendText())}
                    disabled={sending} />
                  {text.trim()
                    ? <button className="chat-send-btn" onClick={sendText} disabled={sending}>
                        {sending ? <i className="bi bi-arrow-repeat adm-spin" /> : <i className="bi bi-send-fill" />}
                      </button>
                    : <button className="chat-mic-btn" onMouseDown={startRecording} disabled={sending}>
                        <i className="bi bi-mic-fill" />
                      </button>
                  }
                </>
              )}
            </div>
          </>
        )}
      </div>

    </div>
  )
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result); r.onerror = rej
    r.readAsDataURL(file)
  })
}
function blobToBase64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result); r.onerror = rej
    r.readAsDataURL(blob)
  })
}
