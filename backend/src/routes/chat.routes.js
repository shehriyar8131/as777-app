import { Router } from 'express'
import {
  getUserMessages,
  userSendMessage,
  getAdminStatus,
  adminListRooms,
  adminGetMessages,
  adminSendMessage,
  adminUnreadCount,
} from '../controllers/chat.controller.js'
import { protect, adminOnly } from '../middleware/auth.middleware.js'

const router = Router()

// User routes
router.get('/messages',       protect, getUserMessages)
router.post('/send',          protect, userSendMessage)
router.get('/admin-status',   protect, getAdminStatus)

// Admin routes
router.get('/admin/rooms',                    protect, adminOnly, adminListRooms)
router.get('/admin/messages/:userId',         protect, adminOnly, adminGetMessages)
router.post('/admin/send/:userId',            protect, adminOnly, adminSendMessage)
router.get('/admin/unread-count',             protect, adminOnly, adminUnreadCount)

export default router
