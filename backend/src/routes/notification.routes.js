import { Router } from 'express'
import {
  myNotifications,
  unreadCount,
  markAllRead,
} from '../controllers/notification.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/my',           protect, myNotifications)
router.get('/unread-count', protect, unreadCount)
router.post('/read-all',    protect, markAllRead)

export default router
