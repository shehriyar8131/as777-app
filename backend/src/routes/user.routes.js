import { Router } from 'express'
import {
  updateProfile,
  changePassword,
  setWithdrawPassword,
  getWithdrawAccounts,
  saveWithdrawAccounts,
  getBalance,
  myTransactions,
  myReferrals,
} from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { Router } from 'express'

const router = Router()

router.use(protect)

router.patch('/profile', updateProfile)
router.patch('/change-password', changePassword)
router.patch('/withdraw-password', setWithdrawPassword)
router.get('/withdraw-accounts', getWithdrawAccounts)
router.put('/withdraw-accounts', saveWithdrawAccounts)
router.get('/balance', getBalance)
router.get('/transactions', myTransactions)
router.get('/referrals', myReferrals)

export default router
