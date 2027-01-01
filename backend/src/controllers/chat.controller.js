import ChatMessage from '../models/ChatMessage.model.js'
import User        from '../models/User.model.js'
import ApiError    from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { getIO }   from '../config/socket.js'
import cloudinary, { hasCloudinary } from '../config/cloudinary.js'

/* ─────────────────────────────────────────
   SHARED: upload helper (base64 → cloudinary or keep data-url)
───────────────────────────────────────── */
async function storeFile(base64DataUrl, folder) {
  if (!base64DataUrl) return null
  if (hasCloudinary) {
    const result = await cloudinary.uploader.upload(base64DataUrl, {
      folder: `as777/chat/${folder}`,
      resource_type: 'auto',
      quality: 'auto:good',
    })
    return result.secure_url
  }
  // fallback: keep as-is (data-url stored in DB — fine for dev)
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

  res.json({ success: true, messages: msgs })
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

  res.status(201).json({ success: true, message: msg })
})

// GET /api/admin/chat/unread-count
export const adminUnreadCount = asyncHandler(async (req, res) => {
  const count = await ChatMessage.countDocuments({ sender:'user', readByAdmin: false })
  res.json({ success: true, count })
})
