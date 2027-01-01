import { Router } from 'express'
import {
  listPending,
  approveDeposit,
  rejectDeposit,
  approveWithdraw,
  rejectWithdraw,
  listUsers,
  toggleUserStatus,
  deleteUser,
  adjustBalance,
  createUser,
  changeUserPassword,
  transferToDownline,
  creditWithdraw,
  creditHistory,
  getReferralTree,
  getUserWithdrawPin,
  setUserWithdrawPin,
  deleteUserWithdrawPin,
  getUserWithdrawAccounts,
  adminCounts,
} from '../controllers/admin.controller.js'
import {
  listAdmin   as listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controllers/banner.controller.js'
import {
  listBonuses,
  createBonus,
  updateBonus,
  deleteBonus,
} from '../controllers/bonus.controller.js'
import { getSettings, updateSettings } from '../controllers/settings.controller.js'
import { getRefBonusSettings, updateRefBonusSettings } from '../controllers/referralBonus.controller.js'
import {
  listFeedback,
  setFeedbackHandled,
  deleteFeedback,
} from '../controllers/feedback.controller.js'
import { uploadBannerMiddleware } from '../config/cloudinary.js'
import { protect, adminOnly } from '../middleware/auth.middleware.js'

const router = Router()
router.use(protect, adminOnly)

router.get('/counts',                    adminCounts)
router.get('/pending', listPending)

router.patch('/deposit/:id/approve',  approveDeposit)
router.patch('/deposit/:id/reject',   rejectDeposit)
router.patch('/withdraw/:id/approve', approveWithdraw)
router.patch('/withdraw/:id/reject',  rejectWithdraw)

router.get('/users',                     listUsers)
router.post('/users/create',             createUser)
router.patch('/users/:id/status',        toggleUserStatus)
router.delete('/users/:id',              deleteUser)
router.patch('/users/:id/password',      changeUserPassword)
router.post('/users/:id/adjust',         adjustBalance)
router.post('/users/:id/transfer',       transferToDownline)
router.post('/users/:id/credit-withdraw', creditWithdraw)
router.get('/users/:id/credit-history',  creditHistory)
router.get('/users/:id/tree',            getReferralTree)
router.get('/users/:id/withdraw-pin',    getUserWithdrawPin)
router.patch('/users/:id/withdraw-pin',  setUserWithdrawPin)
router.delete('/users/:id/withdraw-pin', deleteUserWithdrawPin)
router.get('/users/:id/withdraw-accounts', getUserWithdrawAccounts)

// Promo banners
router.get('/banners',          listBanners)
router.post('/banners',         uploadBannerMiddleware, createBanner)
router.patch('/banners/:id',    uploadBannerMiddleware, updateBanner)
router.delete('/banners/:id',   deleteBanner)

// Bonuses
router.get('/bonuses',          listBonuses)
router.post('/bonuses',         createBonus)
router.patch('/bonuses/:id',    updateBonus)
router.delete('/bonuses/:id',   deleteBonus)

// Site settings
router.get('/settings',         getSettings)
router.patch('/settings',       updateSettings)

// Referral deposit bonus settings
router.get('/referral-bonus-settings',   getRefBonusSettings)
router.patch('/referral-bonus-settings', updateRefBonusSettings)

// User feedback (Reward Feedback)
router.get('/feedback',                   listFeedback)
router.patch('/feedback/:id/handled',     setFeedbackHandled)
router.delete('/feedback/:id',            deleteFeedback)

export default router
