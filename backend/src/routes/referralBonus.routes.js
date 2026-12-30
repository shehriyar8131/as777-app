import { Router } from 'express'
import { myReferralBonuses, claimReferralBonus } from '../controllers/referralBonus.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()
router.use(protect)

router.get('/my',         myReferralBonuses)
router.post('/:id/claim', claimReferralBonus)

export default router
