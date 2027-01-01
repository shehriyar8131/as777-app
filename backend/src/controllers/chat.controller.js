import ChatMessage from '../models/ChatMessage.model.js'
import User        from '../models/User.model.js'
import ApiError    from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { getIO, isAdminOnline } from '../config/socket.js'
import cloudinary, { hasCloudinary } from '../config/cloudinary.js'
import { pushNotification, markChatNotificationsRead } from '../services/notification.service.js'

/* ─────────────────────────────────────────
   SHARED: upload helper (base64 → cloudinary or keep data-url)

   Size guard: most hosts (e.g. Vercel serverless) cap request bodies at
   ~4.5 MB and answer with a bare 413 "Payload Too Large". We reject
   oversized payloads ourselves BEFORE storing, with a readable message.
───────────────────────────────────────── */
const MAX_DATAURL_CHARS = 4_200_000   // ≈ 4.2 MB base64 (< express + host limits)

async function storeFile(base64DataUrl, folder) {
  if (!base64DataUrl) return null
  if (typeof base64DataUrl !== 'string' || !base64DataUrl.startsWith('data:')) {
    throw new ApiError(400, 'Invalid file data')
  }
  if (base64DataUrl.length > MAX_DATAURL_CHARS) {
    throw new ApiError(413, 'File too large — please send a smaller image or a shorter voice note (max ~3 MB)')
  }

  const isVoice = folder === 'voice'

  if (hasCloudinary) {
    if (isVoice) {
      // Cloudinary rejects data:audio/webm;codecs=opus URLs even with resource_type:'video'.
      // Strip the codec parameter from the MIME type so Cloudinary sees just 'audio/webm'.
      // Then upload as resource_type:'video' (Cloudinary stores all audio under video).
      const cleanedDataUrl = base64DataUrl.replace(
        /^(data:audio\/webm)[^;]*(;base64,)/,
        '$1$2'
      )
      try {
        const result = await cloudinary.uploader.upload(cleanedDataUrl, {
          folder: `as777/chat/${folder}`,
          resource_type: 'video',
        })
        return result.secure_url
      } catch (err) {
        // Cloudinary still can't handle it — fall back to storing data-URL in DB.
        // This is safe: the audio player renders data-URLs fine in the browser.
        return base64DataUrl
      }
    } else {
      // Images → standard Cloudinary image upload
      const result = await cloudinary.uploader.upload(base64DataUrl, {
        folder: `as777/chat/${folder}`,
        resource_type: 'image',
        quality: 'auto:good',
      })
      return result.secure_url
    }
  }

  // No Cloudinary configured — store data-URL directly in DB (dev / fallback)
  return base64DataUrl
}

/* ─────────────────────────────────────────
   USER SIDE
───────────────────────────────────────── */

// GET /api/chat/messages?before=<id>&limit=40
export const getUserMessages = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const limit  = Math.min(80, parseInt(req.query.limit, 10) || 40)
  const filter = { roomUser: userId }
  if (req.query.before) {
    filter._id = { $lt: req.query.before }
  }
  const msgs = await ChatMessage.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
  msgs.reverse()

  // mark admin→user messages as read
  await ChatMessage.updateMany(
    { roomUser: userId, sender: 'admin', readByUser: false },
    { $set: { readByUser: true } }
  )

  // user opened the chat → chat notifications are seen
  await markChatNotificationsRead(userId)

  res.json({ success: true, messages: msgs })
})

// GET /api/chat/admin-status — REST fallback for hosts where sockets can't
// stay connected (serverless). Frontend polls this every ~20s.
export const getAdminStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, online: isAdminOnline() })
})

// POST /api/chat/send  { type, text?, fileDataUrl? }
export const userSendMessage = asyncHandler(async (req, res) => {
  const { type = 'text', text, fileDataUrl } = req.body || {}

  if (!['text','image','voice'].includes(type)) throw new ApiError(400, 'Invalid type')
  if (type === 'text' && !text?.trim()) throw new ApiError(400, 'Message text required')
  if ((type === 'image' || type === 'voice') && !fileDataUrl) throw new ApiError(400, 'File data required')

  let fileUrl = null
  if (fileDataUrl) {
    fileUrl = await storeFile(fileDataUrl, type === 'voice' ? 'voice' : 'images')
  }

  const msg = await ChatMessage.create({
    roomUser:     req.user._id,
    sender:       'user',
    type,
    text:         type === 'text' ? text.trim() : undefined,
    fileUrl,
    readByAdmin:  false,
    readByUser:   true,
  })

  // real-time: push to admin room
  try {
    getIO().to('admin:chat').emit('chat:newMessage', {
      roomUserId:   req.user._id.toString(),
      roomUsername: req.user.username,
      message:      msg,
    })
  } catch {}

  res.status(201).json({ success: true, message: msg })
})

/* ─────────────────────────────────────────
   ADMIN SIDE
───────────────────────────────────────── */

// GET /api/admin/chat/rooms  — list all users who have chats, with unread counts
export const adminListRooms = asyncHandler(async (req, res) => {
  // aggregate: group by roomUser, get last message + unread count
  const rooms = await ChatMessage.aggregate([
    {
      $sort: { createdAt: -1 },
    },
    {
      $group: {
        _id:       '$roomUser',
        lastMsg:   { $first: '$$ROOT' },
        unread:    { $sum: { $cond: [{ $and: [{ $eq: ['$sender','user'] }, { $eq: ['$readByAdmin', false] }] }, 1, 0] } },
      },
    },
    { $sort: { 'lastMsg.createdAt': -1 } },
    { $limit: 200 },
  ])

  // populate usernames
  const userIds = rooms.map(r => r._id)
  const users   = await User.find({ _id: { $in: userIds } })
    .select('username phone isActive')
    .lean()
  const userMap = {}
  users.forEach(u => { userMap[u._id.toString()] = u })

  const result = rooms.map(r => ({
    userId:   r._id,
    user:     userMap[r._id.toString()] || { username:'Unknown' },
    lastMsg:  r.lastMsg,
    unread:   r.unread,
  }))

  res.json({ success: true, rooms: result })
})

// GET /api/admin/chat/messages/:userId?before=<id>&limit=40
export const adminGetMessages = asyncHandler(async (req, res) => {
  const { userId } = req.params
  const limit = Math.min(80, parseInt(req.query.limit, 10) || 40)
  const filter = { roomUser: userId }
  if (req.query.before) filter._id = { $lt: req.query.before }

  const msgs = await ChatMessage.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
  msgs.reverse()

  // mark user→admin messages as read
  await ChatMessage.updateMany(
    { roomUser: userId, sender: 'user', readByAdmin: false },
    { $set: { readByAdmin: true } }
  )

  // tell user their messages were read (real-time)
  try {
    getIO().to(`user:${userId}`).emit('chat:readByAdmin')
  } catch {}

  res.json({ success: true, messages: msgs })
})

// POST /api/admin/chat/send/:userId  { type, text?, fileDataUrl? }
export const adminSendMessage = asyncHandler(async (req, res) => {
  const { userId } = req.params
  const { type = 'text', text, fileDataUrl } = req.body || {}

  if (!['text','image','voice'].includes(type)) throw new ApiError(400, 'Invalid type')
  if (type === 'text' && !text?.trim()) throw new ApiError(400, 'Message text required')

  let fileUrl = null
  if (fileDataUrl) {
    fileUrl = await storeFile(fileDataUrl, type === 'voice' ? 'voice' : 'images')
  }

  const msg = await ChatMessage.create({
    roomUser:    userId,
    sender:      'admin',
    type,
    text:        type === 'text' ? text.trim() : undefined,
    fileUrl,
    readByAdmin: true,
    readByUser:  false,
  })

  // real-time: push to the user
  try {
    getIO().to(`user:${userId}`).emit('chat:newMessage', { message: msg })
  } catch {}

  // persisted in-app notification (bell badge / notifications page)
  const preview = type === 'text'
    ? (text || '').trim().slice(0, 120)
    : type === 'image' ? '📷 Photo' : '🎤 Voice message'
  await pushNotification({
    userId,
    type:     'chat',
    title:    'As777 Support',
    message:  preview || 'New message from support',
    meta:     msg._id?.toString(),
  })

  res.status(201).json({ success: true, message: msg })
})

// GET /api/admin/chat/unread-count
export const adminUnreadCount = asyncHandler(async (req, res) => {
  const count = await ChatMessage.countDocuments({ sender:'user', readByAdmin: false })
  res.json({ success: true, count })
})
