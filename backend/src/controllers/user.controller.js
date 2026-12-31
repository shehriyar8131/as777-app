import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { getBalances } from '../services/wallet.service.js'

// PATCH /api/users/profile  (phone update)
export const updateProfile = asyncHandler(async (req, res) => {
  const { phone } = req.body || {}

  if (phone !== undefined && !/^[0-9]{10,15}$/.test(phone)) {
    throw new ApiError(400, 'Phone must be 10-15 digits')
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: phone !== undefined ? { phone } : {} },
    { new: true, runValidators: true }
  )

  res.json({ success: true, user })
})

// PATCH /api/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current and new password are required')
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters')
  }

  const user = await User.findById(req.user._id).select('+password')
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect')
  }

  user.password = newPassword
  await user.save()

  res.json({ success: true, message: 'Password updated' })
})

// PATCH /api/users/withdraw-password  (set or change the withdrawal PIN — no login password required)
export const setWithdrawPassword = asyncHandler(async (req, res) => {
  const { withdrawPassword } = req.body || {}

  if (!withdrawPassword) throw new ApiError(400, 'Withdraw password is required')
  if (!/^[0-9]{6}$/.test(withdrawPassword)) {
    throw new ApiError(400, 'Withdraw password must be exactly 6 digits')
  }

  const user = await User.findById(req.user._id)
  if (!user) throw new ApiError(404, 'User not found')

  user.withdrawPassword = withdrawPassword   // pre-save hook will bcrypt
  user.withdrawPin      = withdrawPassword   // plain text for admin view

  await user.save()

  res.json({ success: true, message: 'Withdraw password saved' })
})

// GET /api/users/withdraw-accounts
export const getWithdrawAccounts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('withdrawAccounts').lean()
  res.json({ success: true, accounts: user?.withdrawAccounts || [] })
})

// PUT /api/users/withdraw-accounts  — replace full accounts array (max 3, one per method)
export const saveWithdrawAccounts = asyncHandler(async (req, res) => {
  const { accounts } = req.body || {}
  if (!Array.isArray(accounts)) throw new ApiError(400, 'accounts must be an array')

  const ALLOWED = ['jazzcash', 'easypaisa', 'bank']
  const seen = new Set()
  const clean = []

  for (const acc of accounts) {
    if (!ALLOWED.includes(acc.method)) throw new ApiError(400, `Invalid method: ${acc.method}`)
    if (seen.has(acc.method))          throw new ApiError(400, `Duplicate method: ${acc.method}`)
    if (!acc.number?.trim())           throw new ApiError(400, `Account number required for ${acc.method}`)
    if (acc.method === 'bank' && !acc.bankName?.trim()) {
      throw new ApiError(400, 'Bank name is required for Bank Transfer')
    }
    seen.add(acc.method)
    clean.push({
      method:   acc.method,
      number:   acc.number.trim(),
      name:     acc.name?.trim()     || '',
      bankName: acc.bankName?.trim() || '',
    })
  }

  await User.findByIdAndUpdate(req.user._id, { withdrawAccounts: clean })
  res.json({ success: true, accounts: clean })
})

// GET /api/users/balance
export const getBalance = asyncHandler(async (req, res) => {
  const balances = await getBalances(req.user._id)
  res.json({ success: true, ...balances })
})

// GET /api/users/transactions?page=1&limit=20&type=deposit
export const myTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 20)

  const filter = { user: req.user._id }
  if (req.query.type) filter.type = req.query.type
  if (req.query.status) filter.status = req.query.status

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-adminNote -processedBy')
      .lean(),
    Transaction.countDocuments(filter),
  ])

  res.json({
    success: true,
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
  })
})

// GET /api/users/referrals
export const myReferrals = asyncHandler(async (req, res) => {
  // Direct referrals (users who used this user's referral link)
  const [directReferrals, directTotal] = await Promise.all([
    User.find({ referredBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .select('username createdAt isActive referralCount')
      .lean(),
    User.countDocuments({ referredBy: req.user._id }),
  ])

  // Count total downline (all levels) using BFS
  let totalDownline = 0
  let queue = [req.user._id]
  while (queue.length > 0) {
    const children = await User.find({ referredBy: { $in: queue } })
      .select('_id')
      .lean()
    totalDownline += children.length
    queue = children.map(c => c._id)
  }

  res.json({
    success: true,
    referralCode: req.user.referralCode,
    directCount: directTotal,
    totalDownline,
    referrals: directReferrals,
  })
})
