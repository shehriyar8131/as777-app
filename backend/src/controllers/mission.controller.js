import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import SiteSettings from '../models/SiteSettings.model.js'
import asyncHandler from '../utils/asyncHandler.js'
import { creditBalance } from '../services/wallet.service.js'

/* ── GET /api/missions/status
 * Returns status of each mission for the logged-in user:
 *   signup:       done=true if bonus already credited, canClaim=false
 *   firstDeposit: done=true if bonus already credited,
 *                 canClaim=true if user has ≥1 approved deposit but hasn't claimed yet
 */
export const missionStatus = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const cfg    = await SiteSettings.getSingleton()

  // Check if signup bonus already credited
  const signupClaimed = await Transaction.exists({
    user: userId, type: 'bonus', adminNote: 'Sign up bonus',
  })

  // Check if first-deposit bonus already credited
  const firstDepositClaimed = await Transaction.exists({
    user: userId, type: 'bonus', adminNote: 'First deposit bonus',
  })

  // Check if user has at least one approved deposit
  const hasDeposit = await Transaction.exists({
    user: userId, type: 'deposit', status: 'approved',
  })

  res.json({
    success: true,
    missions: {
      signup: {
        enabled:    cfg.signupBonusEnabled,
        showMin:    cfg.signupBonusShowMin,
        showMax:    cfg.signupBonusShowMax,
        amount:     cfg.signupBonusAmount,
        claimed:    !!signupClaimed,
        canClaim:   false,
      },
      firstDeposit: {
        enabled:    cfg.firstDepositBonusEnabled,
        showMin:    cfg.firstDepositBonusShowMin,
        showMax:    cfg.firstDepositBonusShowMax,
        amount:     cfg.firstDepositBonusAmount,
        claimed:    !!firstDepositClaimed,
        canClaim:   !!hasDeposit && !firstDepositClaimed,
      },
    },
  })
})

/* ── POST /api/missions/claim/:type
 * Manual claim for first-deposit bonus (only if auto didn't fire)
 */
export const claimMission = asyncHandler(async (req, res) => {
  const { type } = req.params
  const userId   = req.user._id

  if (type !== 'firstDeposit') {
    return res.status(400).json({ success: false, message: 'Only firstDeposit can be manually claimed' })
  }

  const cfg = await SiteSettings.getSingleton()
  if (!cfg.firstDepositBonusEnabled || cfg.firstDepositBonusAmount <= 0) {
    return res.status(400).json({ success: false, message: 'First deposit bonus is not enabled' })
  }

  // Already claimed?
  const already = await Transaction.exists({
    user: userId, type: 'bonus', adminNote: 'First deposit bonus',
  })
  if (already) return res.status(400).json({ success: false, message: 'Already claimed' })

  // Must have at least one approved deposit
  const hasDeposit = await Transaction.exists({
    user: userId, type: 'deposit', status: 'approved',
  })
  if (!hasDeposit) {
    return res.status(400).json({ success: false, message: 'Make a deposit first to claim this bonus' })
  }

  const amount       = cfg.firstDepositBonusAmount
  const balanceAfter = await creditBalance(userId, amount)

  await Transaction.create({
    user: userId, type: 'bonus', method: 'admin',
    status: 'approved', amount,
    adminNote: 'First deposit bonus',
    balanceAfter,
  })

  res.json({ success: true, message: `Bonus of PKR ${amount.toLocaleString()} credited!`, amount, balanceAfter })
})
