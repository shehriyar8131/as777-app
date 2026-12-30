import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import SiteSettings from '../models/SiteSettings.model.js'
import asyncHandler from '../utils/asyncHandler.js'
import { creditBalance } from '../services/wallet.service.js'

/* ── GET /api/missions/status ── */
export const missionStatus = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const cfg    = await SiteSettings.getSingleton()

  const signupClaimed = await Transaction.exists({
    user: userId, type: 'bonus', adminNote: 'Sign up bonus',
  })

  const appInstallClaimed = await Transaction.exists({
    user: userId, type: 'bonus',
    adminNote: { $in: ['First deposit bonus', 'App install bonus'] },
  })

  res.json({
    success: true,
    missions: {
      signup: {
        enabled:  cfg.signupBonusEnabled,
        showMin:  cfg.signupBonusShowMin,
        showMax:  cfg.signupBonusShowMax,
        amount:   cfg.signupBonusAmount,
        claimed:  !!signupClaimed,
        // User manually claims from Mission tab
        canClaim: !signupClaimed,
      },
      firstDeposit: {
        enabled:  cfg.firstDepositBonusEnabled,
        showMin:  cfg.firstDepositBonusShowMin,
        showMax:  cfg.firstDepositBonusShowMax,
        amount:   cfg.firstDepositBonusAmount,
        claimed:  !!appInstallClaimed,
        // frontend will check if app is installed before showing Claim
        canClaim: !appInstallClaimed,
      },
    },
  })
})

/* ── POST /api/missions/claim/:type ── */
export const claimMission = asyncHandler(async (req, res) => {
  const { type } = req.params
  const userId   = req.user._id

  if (!['signup', 'firstDeposit'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Invalid mission type' })
  }

  const cfg = await SiteSettings.getSingleton()

  if (type === 'signup') {
    if (!cfg.signupBonusEnabled || cfg.signupBonusAmount <= 0)
      return res.status(400).json({ success: false, message: 'Sign up bonus is not enabled' })

    const already = await Transaction.exists({ user: userId, type: 'bonus', adminNote: 'Sign up bonus' })
    if (already)
      return res.status(400).json({ success: false, message: 'Already claimed' })

    const amount       = cfg.signupBonusAmount
    const balanceAfter = await creditBalance(userId, amount)
    await Transaction.create({ user: userId, type: 'bonus', method: 'admin', status: 'approved', amount, adminNote: 'Sign up bonus', balanceAfter })
    return res.json({ success: true, message: `Sign up bonus PKR ${amount.toLocaleString()} credited! 🎉`, amount, balanceAfter })
  }

  // firstDeposit = App install bonus
  if (!cfg.firstDepositBonusEnabled || cfg.firstDepositBonusAmount <= 0)
    return res.status(400).json({ success: false, message: 'App install bonus is not enabled' })

  const already = await Transaction.exists({
    user: userId, type: 'bonus',
    adminNote: { $in: ['First deposit bonus', 'App install bonus'] },
  })
  if (already)
    return res.status(400).json({ success: false, message: 'Already claimed' })

  const amount       = cfg.firstDepositBonusAmount
  const balanceAfter = await creditBalance(userId, amount)
  await Transaction.create({ user: userId, type: 'bonus', method: 'admin', status: 'approved', amount, adminNote: 'App install bonus', balanceAfter })
  return res.json({ success: true, message: `App install bonus PKR ${amount.toLocaleString()} credited! 🎉`, amount, balanceAfter })
})
