import { Router } from 'express'
import { listPublic } from '../controllers/banner.controller.js'

const router = Router()

// Public endpoint — no auth required
router.get('/', listPublic)

export default router
