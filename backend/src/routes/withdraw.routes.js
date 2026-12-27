import { Router } from 'express'
import { requestWithdraw, myWithdrawals } from '../controllers/wallet.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.post('/', protect, requestWithdraw)
router.get('/my', protect, myWithdrawals)

export default router
