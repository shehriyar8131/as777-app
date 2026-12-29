import { Router } from 'express'
import { missionStatus, claimMission } from '../controllers/mission.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = Router()
router.use(protect)

router.get('/status',          missionStatus)
router.post('/claim/:type',    claimMission)

export default router
