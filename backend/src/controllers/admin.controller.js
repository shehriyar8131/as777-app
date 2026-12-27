import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'

// GET /api/admin/pending?type=deposit|withdraw
export const listPending = asyncHandler(async (req, res) => {
  const type = req.query.type === 'withdraw' ? 'withdraw' : 'deposit'

  const items = await Transaction.find({ type, status: 'pending' })
    .sort({ createdAt: 1 })
    .populate('user', 'username phone')
    .lean()

  res.json({ success: true, type, items })
})

// Atomically claim a pending transaction so two admins cannot double-process it
const claimTransaction = async (id, type, status, adminId) =>
  Transaction.findOneAndUpdate(
    { _id: id, type, status: 'pending' },
    { status, processedBy: adminId },
    { new: true }
  )

// PATCH /api/admin/deposit/:id/approve
export const approveDeposit = asyncHandler(async (req, res) => {
  const tx = await claimTransaction(req.params.id, 'deposit', 'approved', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')

  const balance = await creditBalance(tx.user, tx.amount)
  tx.balanceAfter = balance
  await tx.save()

  res.json({ success: true, message: 'Deposit approved', transaction: tx })
})

// PATCH /api/admin/deposit/:id/reject
export const rejectDeposit = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const tx = await claimTransaction(req.params.id, 'deposit', 'rejected', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')

  tx.adminNote = note
  await tx.save()

  res.json({ success: true, message: 'Deposit rejected', transaction: tx })
})

// PATCH /api/admin/withdraw/:id/approve
// Funds were already debited when the request was created.
export const approveWithdraw = asyncHandler(async (req, res) => {
  const tx = await claimTransaction(req.params.id, 'withdraw', 'approved', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')

  const user = await User.findById(tx.user).select('balance')
  tx.balanceAfter = user?.balance ?? null
  await tx.save()

  res.json({ success: true, message: 'Withdrawal approved', transaction: tx })
})

// PATCH /api/admin/withdraw/:id/reject  -> refund the held amount
export const rejectWithdraw = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const tx = await claimTransaction(req.params.id, 'withdraw', 'rejected', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')

  const balance = await creditBalance(tx.user, tx.amount)
  tx.adminNote = note
  tx.balanceAfter = balance
  await tx.save()

  res.json({ success: true, message: 'Withdrawal rejected, amount refunded', transaction: tx })
})

// GET /api/admin/users?page=1&limit=20
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)

  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(),
  ])

  res.json({ success: true, users, page, pages: Math.ceil(total / limit), total })
})

// PATCH /api/admin/users/:id/status  { isActive: true|false }
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body || {}
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false')

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { new: true }
  ).lean()

  if (!user) throw new ApiError(404, 'User not found')
  res.json({ success: true, user })
})

// POST /api/admin/users/create  { username, password, phone, accountType, sharePercent }
export const createUser = asyncHandler(async (req, res) => {
  const { username, password, phone, accountType = 'user', sharePercent = 0 } = req.body || {}

  if (!username || !password) throw new ApiError(400, 'Username and password are required')
  if (password.length < 6)    throw new ApiError(400, 'Password must be at least 6 characters')
  if (phone && !/^[0-9]{10,15}$/.test(phone.trim())) throw new ApiError(400, 'Phone must be 10-15 digits')

  const validRoles = ['user', 'company']
  const role = validRoles.includes(accountType) ? accountType : 'user'

  const share = role === 'company' ? Math.min(100, Math.max(0, Number(sharePercent) || 0)) : 0

  const user = await User.create({
    username:     username.trim(),
    password,
    phone:        phone?.trim() || undefined,
    role,
    sharePercent: share,
    isActive:     true,
  })

  res.status(201).json({
    success: true,
    user: {
      _id:          user._id,
      username:     user.username,
      phone:        user.phone,
      role:         user.role,
      sharePercent: user.sharePercent,
      isActive:     user.isActive,
      createdAt:    user.createdAt,
    },
  })
})

// PATCH /api/admin/users/:id/change-password  { newPassword }
export const changeUserPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body || {}
  if (!newPassword || newPassword.length < 6) throw new ApiError(400, 'Password must be at least 6 characters')

  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')

  user.password = newPassword
  await user.save()

  res.json({ success: true, message: 'Password updated' })
})
export const adjustBalance = asyncHandler(async (req, res) => {
  const { amount, note } = req.body || {}
  const amt = Number(amount)

  if (!Number.isFinite(amt) || amt === 0) throw new ApiError(400, 'Non-zero amount is required')

  let balanceAfter
  if (amt > 0) {
    balanceAfter = await creditBalance(req.params.id, amt)
  } else {
    balanceAfter = await debitBalance(req.params.id, Math.abs(amt))
  }

  const tx = await Transaction.create({
    user: req.params.id,
    type: 'adjustment',
    method: 'admin',
    status: 'approved',
    amount: Math.abs(amt),
    adminNote: note || 'Manual admin adjustment',
    processedBy: req.user._id,
    balanceAfter,
  })

  res.json({ success: true, transaction: tx })
})
