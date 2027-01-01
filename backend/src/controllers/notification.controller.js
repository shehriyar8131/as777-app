import Notification from '../models/Notification.model.js'
import asyncHandler from '../utils/asyncHandler.js'

// GET /api/notifications/my?unreadOnly=true&limit=50
export const myNotifications = asyncHandler(async (req, res) => {
  const limit      = Math.min(100, parseInt(req.query.limit, 10) || 50)
  const unreadOnly = req.query.unreadOnly === 'true'

  const filter = { user: req.user._id }
  if (unreadOnly) filter.read = false

  const [items, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ])

  res.json({ success: true, notifications: items, unread })
})

// GET /api/notifications/unread-count
export const unreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, read: false })
  res.json({ success: true, count })
})

// POST /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, read: false },
    { $set: { read: true } }
  )
  res.json({ success: true })
})
