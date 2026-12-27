import mongoose from 'mongoose'
import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import CreditTransaction from '../models/CreditTransaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'

// ─────────────────────────────────────────────────────────
// PENDING TRANSACTIONS
// ─────────────────────────────────────────────────────────
export const listPending = asyncHandler(async (req, res) => {
  const type = req.query.type === 'withdraw' ? 'withdraw' : 'deposit'
  const items = await Transaction.find({ type, status: 'pending' })
    .sort({ createdAt: 1 })
    .populate('user', 'username phone')
    .lean()
  res.json({ success: true, type, items })
})

const claimTransaction = (id, type, status, adminId) =>
  Transaction.findOneAndUpdate(
    { _id: id, type, status: 'pending' },
    { status, processedBy: adminId },
    { new: true }
  )

export const approveDeposit = asyncHandler(async (req, res) => {
  const tx = await claimTransaction(req.params.id, 'deposit', 'approved', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')
  const balance = await creditBalance(tx.user, tx.amount)
  tx.balanceAfter = balance
  await tx.save()
  res.json({ success: true, message: 'Deposit approved', transaction: tx })
})

export const rejectDeposit = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const tx = await claimTransaction(req.params.id, 'deposit', 'rejected', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')
  tx.adminNote = note
  await tx.save()
  res.json({ success: true, message: 'Deposit rejected', transaction: tx })
})

export const approveWithdraw = asyncHandler(async (req, res) => {
  const tx = await claimTransaction(req.params.id, 'withdraw', 'approved', req.user._id)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')
  const user = await User.findById(tx.user).select('balance')
  tx.balanceAfter = user?.balance ?? null
  await tx.save()
  res.json({ success: true, message: 'Withdrawal approved', transaction: tx })
})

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

// ─────────────────────────────────────────────────────────
// USER MANAGEMENT
// All roles except main_account & admin are shown as plain users.
// Site-registered users (no createdBy) also appear.
// ─────────────────────────────────────────────────────────

// GET /api/admin/users?page=1&limit=50&search=
export const listUsers = asyncHandler(async (req, res) => {
  const page   = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit  = Math.min(100, parseInt(req.query.limit, 10) || 50)
  const search = req.query.search?.trim() || ''

  // Show every account except main_account itself
  const filter = { role: { $ne: 'main_account' } }
  if (search) {
    filter.$or = [
      { username: { $regex: search, $options: 'i' } },
      { phone:    { $regex: search, $options: 'i' } },
    ]
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ])

  const userIds = users.map((u) => u._id)

  // Cash per user = approved deposits − approved withdrawals
  const cashAgg = await Transaction.aggregate([
    { $match: { user: { $in: userIds }, status: 'approved', type: { $in: ['deposit', 'withdraw'] } } },
    { $group: {
      _id: '$user',
      deposits:    { $sum: { $cond: [{ $eq: ['$type', 'deposit']  }, '$amount', 0] } },
      withdrawals: { $sum: { $cond: [{ $eq: ['$type', 'withdraw'] }, '$amount', 0] } },
    }},
  ])
  const cashMap = {}
  cashAgg.forEach((r) => { cashMap[r._id.toString()] = r.deposits - r.withdrawals })

  // Totals row (sum across all matching users, not just this page)
  const totalAgg = await Transaction.aggregate([
    { $match: { status: 'approved', type: { $in: ['deposit', 'withdraw'] } } },
    { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'u' } },
    { $unwind: '$u' },
    { $match: { 'u.role': { $ne: 'main_account' } } },
    { $group: {
      _id: null,
      deposits:    { $sum: { $cond: [{ $eq: ['$type', 'deposit']  }, '$amount', 0] } },
      withdrawals: { $sum: { $cond: [{ $eq: ['$type', 'withdraw'] }, '$amount', 0] } },
    }},
  ])
  const totalCash   = (totalAgg[0]?.deposits ?? 0) - (totalAgg[0]?.withdrawals ?? 0)
  const totalCredit = await User.aggregate([
    { $match: { role: { $ne: 'main_account' } } },
    { $group: { _id: null, cr: { $sum: '$creditReceived' }, rem: { $sum: '$creditRemaining' }, bal: { $sum: '$balance' } } },
  ])
  const totals = {
    creditReceived:  totalCredit[0]?.cr  ?? 0,
    creditRemaining: totalCredit[0]?.rem ?? 0,
    balance:         totalCredit[0]?.bal ?? 0,
    cash:            totalCash,
  }

  const enriched = users.map((u) => {
    const id   = u._id.toString()
    const cash = cashMap[id] ?? 0
    // Exposure = credit used but not yet returned = creditReceived - creditRemaining
    const exposure       = (u.creditReceived ?? 0) - (u.creditRemaining ?? 0)
    // Available Balance = creditRemaining − balance (what's still distributable)
    const availableBalance = (u.creditRemaining ?? 0) - (u.balance ?? 0)
    // Client P/L = cash (positive = deposited more → profit for house)
    return { ...u, _cash: cash, _exposure: exposure, _availableBalance: availableBalance }
  })

  res.json({ success: true, users: enriched, page, pages: Math.ceil(total / limit), total, totals })
})

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body || {}
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false')
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).lean()
  if (!user) throw new ApiError(404, 'User not found')
  res.json({ success: true, user })
})

// POST /api/admin/users/create  { username, password, phone, sharePercent }
// Only creates plain 'user' role — simple, no types
export const createUser = asyncHandler(async (req, res) => {
  const { username, password, phone, sharePercent = 0 } = req.body || {}

  if (!username || !password) throw new ApiError(400, 'Username and password are required')
  if (password.length < 6)    throw new ApiError(400, 'Password must be at least 6 characters')
  if (!phone || !/^[0-9]{10,15}$/.test(phone.trim()))
    throw new ApiError(400, 'WhatsApp number is required (10-15 digits)')

  const share = Math.min(100, Math.max(0, Number(sharePercent) || 0))

  const user = await User.create({
    username:     username.trim(),
    password,
    phone:        phone.trim(),
    role:         'user',
    sharePercent: share,
    isActive:     true,
    createdBy:    req.user._id,
  })

  res.status(201).json({
    success: true,
    user: {
      _id: user._id, username: user.username, phone: user.phone,
      role: user.role, sharePercent: user.sharePercent,
      isActive: user.isActive, createdAt: user.createdAt,
    },
  })
})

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
  if (amt > 0) balanceAfter = await creditBalance(req.params.id, amt)
  else         balanceAfter = await debitBalance(req.params.id, Math.abs(amt))

  const tx = await Transaction.create({
    user: req.params.id, type: 'adjustment', method: 'admin',
    status: 'approved', amount: Math.abs(amt),
    adminNote: note || 'Manual admin adjustment',
    processedBy: req.user._id, balanceAfter,
  })
  res.json({ success: true, transaction: tx })
})

// ─────────────────────────────────────────────────────────
// CREDIT / CASH TRANSFER  (main_account → user)
// POST /api/admin/users/:id/transfer
// body: { transferType: 'credit'|'cash', amount, note }
// ─────────────────────────────────────────────────────────
export const transferToDownline = asyncHandler(async (req, res) => {
  const { transferType, amount, note } = req.body || {}
  const amt = Number(amount)

  if (!['credit', 'cash'].includes(transferType))
    throw new ApiError(400, 'transferType must be "credit" or "cash"')
  if (!Number.isFinite(amt) || amt <= 0)
    throw new ApiError(400, 'Amount must be a positive number')

  const sender = await User.findById(req.user._id)
  if (!sender) throw new ApiError(404, 'Sender not found')
  const target = await User.findById(req.params.id)
  if (!target) throw new ApiError(404, 'Target account not found')
  if (target.role === 'main_account') throw new ApiError(400, 'Cannot transfer to main account')

  const session = await mongoose.startSession()
  session.startTransaction()
  let ctx
  try {
    if (transferType === 'credit') {
      // main_account has unlimited credit; others need creditRemaining
      if (sender.role !== 'main_account') {
        if ((sender.creditRemaining ?? 0) < amt)
          throw new ApiError(400, 'Insufficient credit remaining')
        await User.updateOne({ _id: sender._id }, { $inc: { creditRemaining: -amt } }, { session })
      }
      await User.updateOne(
        { _id: target._id },
        { $inc: { creditReceived: amt, creditRemaining: amt } },
        { session }
      )
    } else {
      if (sender.balance < amt) throw new ApiError(400, 'Insufficient cash balance')
      await User.updateOne({ _id: sender._id }, { $inc: { balance: -amt } }, { session })
      await User.updateOne({ _id: target._id }, { $inc: { balance:  amt } }, { session })
    }

    const [sAfter, tAfter] = await Promise.all([
      User.findById(sender._id).select('creditRemaining balance').session(session).lean(),
      User.findById(target._id).select('creditReceived creditRemaining balance').session(session).lean(),
    ])

    ctx = await CreditTransaction.create([{
      from: sender._id, to: target._id,
      type: transferType, amount: amt, note,
      fromCreditAfter:  sAfter.creditRemaining,
      toCreditAfter:    tAfter.creditRemaining,
      fromBalanceAfter: sAfter.balance,
      toBalanceAfter:   tAfter.balance,
    }], { session })

    await session.commitTransaction()
  } catch (err) {
    await session.abortTransaction()
    throw err
  } finally {
    session.endSession()
  }

  res.status(201).json({ success: true, transaction: ctx[0] })
})

// POST /api/admin/users/:id/credit-withdraw  { amount, note }
// Takes back unused credit from a user (reduces their creditRemaining)
export const creditWithdraw = asyncHandler(async (req, res) => {
  const { amount, note } = req.body || {}
  const amt = Number(amount)
  if (!Number.isFinite(amt) || amt <= 0) throw new ApiError(400, 'Amount must be a positive number')

  const target = await User.findById(req.params.id)
  if (!target) throw new ApiError(404, 'User not found')
  if ((target.creditRemaining ?? 0) < amt)
    throw new ApiError(400, 'User does not have enough credit remaining')

  await User.updateOne(
    { _id: target._id },
    { $inc: { creditRemaining: -amt } }
  )

  const sender = await User.findById(req.user._id)
  // If sender is not main_account, give credit back to them
  if (sender && sender.role !== 'main_account') {
    await User.updateOne({ _id: sender._id }, { $inc: { creditRemaining: amt } })
  }

  const tAfter = await User.findById(target._id).select('creditReceived creditRemaining balance').lean()

  const ctx = await CreditTransaction.create({
    from: req.user._id, to: target._id,
    type: 'credit', amount: -amt, note: note || 'Credit withdrawn by admin',
    toCreditAfter: tAfter.creditRemaining,
  })

  res.status(201).json({ success: true, transaction: ctx })
})

// GET /api/admin/users/:id/credit-history
export const creditHistory = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50,  parseInt(req.query.limit, 10) || 20)
  const id    = req.params.id

  const [items, total] = await Promise.all([
    CreditTransaction.find({ $or: [{ from: id }, { to: id }] })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .populate('from', 'username role').populate('to', 'username role').lean(),
    CreditTransaction.countDocuments({ $or: [{ from: id }, { to: id }] }),
  ])
  res.json({ success: true, items, page, pages: Math.ceil(total / limit), total })
})
