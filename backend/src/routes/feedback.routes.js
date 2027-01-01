import { Router } from 'express'
import { submitFeedback } from '../controllers/feedback.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

// Any logged-in user can submit feedback
router.post('/', protect, submitFeedback)

export default router
