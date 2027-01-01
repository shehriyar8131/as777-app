import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'
import { notifyAdmins } from '../services/notification.service.js'

// POST /api/deposit  { amount, method, reference }
// Balance is credited only after admin approval.
export const requestDeposit = asyncHandler(async (req, res) => {
  const { amount, method = 'upi', reference } = req.body || {}

  const amt = Number(amount)
  if (!Number.isFinite(amt) || amt < 100) {
    throw new ApiError(400, 'Minimum deposit amount is 100')
  }
  if (!reference) throw new ApiError(400, 'UTR / reference number is required')

  const tx = await Transaction.create({
    user: req.user._id,
    type: 'deposit',
    method,
    amount: Math.round(amt * 100) / 100,
    reference,
  })

  res.status(201).json({
    success: true,
    message: 'Deposit request submitted. It will be reviewed shortly.',
    transaction: tx,
  })
})

// GET /api/deposit/my
export const myDeposits = asyncHandler(async (req, res) => {
  const items = await Transaction.find({ user: req.user._id, type: 'deposit' })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  res.json({ success: true, items })
})

// POST /api/withdraw  { amount, method, withdrawPassword }
// Balance is debited atomically on request; rejected withdrawals are refunded.
export const requestWithdraw = asyncHandler(async (req, res) => {
  const { amount, method = 'upi', withdrawPassword } = req.body || {}

  const amt = Number(amount)
  if (!Number.isFinite(amt) || amt < 100) {
    throw new ApiError(400, 'Minimum withdrawal amount is 100')
  }
  if (!withdrawPassword) throw new ApiError(400, 'Withdraw password is required')

  const user = await User.findById(req.user._id).select('+withdrawPassword')
  if (!user.withdrawPassword) throw new ApiError(400, 'Set your withdraw password first')
  if (!(await user.compareWithdrawPassword(withdrawPassword))) {
    throw new ApiError(401, 'Incorrect withdraw password')
  }

  const rounded = Math.round(amt * 100) / 100

  // Debit first (atomic), then record the request. If recording fails, refund.
  await debitBalance(user._id, rounded)
  let tx
  try {
    tx = await Transaction.create({
      user: user._id,
      type: 'withdraw',
      method,
      amount: rounded,
    })
  } catch (err) {
    await creditBalance(user._id, rounded)
    throw err
  }

  // notify online admins — new withdrawal request
  notifyAdmins({
    type:    'withdraw_request',
    message: `💸 Withdrawal request: ${user.username} — Rs ${rounded.toLocaleString()}`,
    txId:    String(tx._id),
  })

  res.status(201).json({
    success: true,
    message: 'Withdrawal request submitted.',
    transaction: tx,
  })
})

// GET /api/withdraw/my
export const myWithdrawals = asyncHandler(async (req, res) => {
  const items = await Transaction.find({ user: req.user._id, type: 'withdraw' })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  res.json({ success: true, items })
})
