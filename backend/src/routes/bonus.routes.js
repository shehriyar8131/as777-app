import { Router } from 'express'
import { myBonuses, claimBonus } from '../controllers/bonus.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()
router.use(protect)

router.get('/my',         myBonuses)
router.post('/:id/claim', claimBonus)

export default router
