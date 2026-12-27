import { Router } from 'express'
import { requestDeposit, myDeposits } from '../controllers/wallet.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()

router.post('/', protect, requestDeposit)
router.get('/my', protect, myDeposits)

export default router
