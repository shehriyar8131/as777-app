import mongoose from 'mongoose'
import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import CreditTransaction from '../models/CreditTransaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'

/* ── Downline scoping ─────────────────────────────────────
 * main_account / admin : see every account EXCEPT main_account rows
 *                        and their own row.
 * company / agent      : see only the accounts they created
 *                        (their downline).
 * ──────────────────────────────────────────────────────── */
const DOWNLINE_ROLES = ['company', 'agent']
const isScopedReq = (req) => DOWNLINE_ROLES.includes(req.user.role)

const userListFilter = (req) =>
  isScopedReq(req)
    ? { createdBy: req.user._id }
    : { role: { $ne: 'main_account' }, _id: { $ne: req.user._id } }

const downlineIds = async (req) => {
  if (!isScopedReq(req)) return null
  const rows = await User.find({ createdBy: req.user._id }).select('_id').lean()
  return rows.map((r) => r._id)
}

const assertDownline = async (req, userId) => {
  if (!isScopedReq(req)) return
  const owned = await User.exists({ _id: userId, createdBy: req.user._id })
  if (!owned) throw new ApiError(403, 'This account is not in your downline')
}

const ownershipFilter = (ids) => (ids ? { user: { $in: ids } } : {})

// ─────────────────────────────────────────────────────────
// PENDING TRANSACTIONS
// ─────────────────────────────────────────────────────────
export const listPending = asyncHandler(async (req, res) => {
  const type = req.query.type === 'withdraw' ? 'withdraw' : 'deposit'
  const query = { type, status: 'pending' }
  const ids = await downlineIds(req)
  if (ids) query.user = { $in: ids }

  const items = await Transaction.find(query)
    .sort({ createdAt: 1 })
    .populate('user', 'username phone')
    .lean()

  res.json({ success: true, type, items })
})

const claimTransaction = (id, type, status, adminId, extra = {}) =>
  Transaction.findOneAndUpdate(
    { _id: id, type, status: 'pending', ...extra },
    { status, processedBy: adminId },
    { new: true }
  )

export const approveDeposit = asyncHandler(async (req, res) => {
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'deposit', 'approved', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')
  const balance = await creditBalance(tx.user, tx.amount)
  tx.balanceAfter = balance
  await tx.save()
  res.json({ success: true, message: 'Deposit approved', transaction: tx })
})

export const rejectDeposit = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'deposit', 'rejected', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')
  tx.adminNote = note
  await tx.save()
  res.json({ success: true, message: 'Deposit rejected', transaction: tx })
})

export const approveWithdraw = asyncHandler(async (req, res) => {
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'withdraw', 'approved', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')
  const user = await User.findById(tx.user).select('balance')
  tx.balanceAfter = user?.balance ?? null
  await tx.save()
  res.json({ success: true, message: 'Withdrawal approved', transaction: tx })
})

export const rejectWithdraw = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'withdraw', 'rejected', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')
  const balance = await creditBalance(tx.user, tx.amount)
  tx.adminNote = note
  tx.balanceAfter = balance
  await tx.save()
  res.json({ success: true, message: 'Withdrawal rejected, amount refunded', transaction: tx })
})

// ─────────────────────────────────────────────────────────
// USER MANAGEMENT
// ─────────────────────────────────────────────────────────

// GET /api/admin/users?page=1&limit=20&company=<id>
export const listUsers = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)

  let filter = userListFilter(req)
  const drillId = req.query.company || req.query.owner
  if (drillId && !isScopedReq(req)) {
    if (!/^[0-9a-fA-F]{24}$/.test(drillId)) throw new ApiError(400, 'Invalid account id')
    const owner = await User.findOne({ _id: drillId, role: { $in: DOWNLINE_ROLES } }).lean()
    if (!owner) throw new ApiError(404, 'Company or agent account not found')
    filter = { createdBy: drillId }
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ])

  // For each row: attach credit stats + cash + P/L + upline balance + downline user count
  const userIds = users.map((u) => u._id)

  // Cash = sum of approved deposits - sum of approved withdrawals (per user)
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

  // P/L Downline = cash of all users directly below each account
  const downlineCashAgg = await Transaction.aggregate([
    { $match: { status: 'approved', type: { $in: ['deposit', 'withdraw'] } } },
    { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'u' } },
    { $unwind: '$u' },
    { $match: { 'u.createdBy': { $in: userIds } } },
    { $group: {
        _id: '$u.createdBy',
        deposits:    { $sum: { $cond: [{ $eq: ['$type', 'deposit']  }, '$amount', 0] } },
        withdrawals: { $sum: { $cond: [{ $eq: ['$type', 'withdraw'] }, '$amount', 0] } },
    }},
  ])
  const plMap = {}
  downlineCashAgg.forEach((r) => { plMap[r._id.toString()] = r.deposits - r.withdrawals })

  // Downline user count
  const userCountAgg = await User.aggregate([
    { $match: { createdBy: { $in: userIds } } },
    { $group: { _id: '$createdBy', count: { $sum: 1 } } },
  ])
  const userCountMap = {}
  userCountAgg.forEach((r) => { userCountMap[r._id.toString()] = r.count })

  const enriched = users.map((u) => {
    const id = u._id.toString()
    const cash = cashMap[id] ?? 0
    const pl   = plMap[id]   ?? 0
    // Balance UpLine: credit given minus credit used by this account  = creditReceived - balance
    const balUpline = (u.creditReceived ?? 0) - (u.balance ?? 0)
    return {
      ...u,
      _cash:         cash,
      _plDownline:   pl,
      _balUpline:    balUpline,
      _downlineUsers: userCountMap[id] ?? 0,
    }
  })

  res.json({ success: true, users: enriched, page, pages: Math.ceil(total / limit), total })
})

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body || {}
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false')
  await assertDownline(req, req.params.id)
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).lean()
  if (!user) throw new ApiError(404, 'User not found')
  res.json({ success: true, user })
})

export const createUser = asyncHandler(async (req, res) => {
  const { username, password, phone, accountType = 'user', sharePercent = 0 } = req.body || {}

  if (!username || !password) throw new ApiError(400, 'Username and password are required')
  if (password.length < 6)    throw new ApiError(400, 'Password must be at least 6 characters')
  if (!phone || !/^[0-9]{10,15}$/.test(phone.trim()))
    throw new ApiError(400, 'WhatsApp number is required (10-15 digits)')

  const creatableByRole = {
    main_account: ['user', 'agent', 'company', 'admin'],
    admin:        ['user', 'agent', 'company', 'admin'],
    company:      ['user', 'agent'],
    agent:        ['user'],
  }
  const creatable = creatableByRole[req.user.role] || ['user']
  if (!creatable.includes(accountType)) throw new ApiError(403, 'You cannot create this account type')

  const role  = accountType
  const share = ['company', 'agent'].includes(role)
    ? Math.min(100, Math.max(0, Number(sharePercent) || 0)) : 0

  const user = await User.create({
    username: username.trim(),
    password,
    phone:    phone.trim(),
    role,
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
  await assertDownline(req, req.params.id)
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
  await assertDownline(req, req.params.id)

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
// CREDIT / CASH TRANSFER  (upline → downline)
// POST /api/admin/users/:id/transfer
// body: { transferType: 'credit'|'cash', amount, note }
//
// credit : increases target's creditReceived + creditRemaining;
//          decreases sender's creditRemaining (upline must have enough)
// cash   : moves real balance from sender → receiver
// ─────────────────────────────────────────────────────────
export const transferToDownline = asyncHandler(async (req, res) => {
  const { transferType, amount, note } = req.body || {}
  const amt = Number(amount)

  if (!['credit', 'cash'].includes(transferType))
    throw new ApiError(400, 'transferType must be "credit" or "cash"')
  if (!Number.isFinite(amt) || amt <= 0)
    throw new ApiError(400, 'Amount must be a positive number')

  // Only non-user roles may transfer; main_account has unlimited credit,
  // others must have sufficient creditRemaining / balance.
  const sender = await User.findById(req.user._id)
  if (!sender) throw new ApiError(404, 'Sender not found')

  const target = await User.findById(req.params.id)
  if (!target) throw new ApiError(404, 'Target account not found')

  // Target must be in sender's downline (or sender is main/admin)
  if (isScopedReq(req)) {
    if (String(target.createdBy) !== String(sender._id))
      throw new ApiError(403, 'Target is not in your downline')
  }

  const session = await mongoose.startSession()
  session.startTransaction()
  let ctx
  try {
    if (transferType === 'credit') {
      // main_account has infinite credit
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
      // cash transfer  — debit sender's balance
      if (sender.balance < amt)
        throw new ApiError(400, 'Insufficient cash balance')
      await User.updateOne({ _id: sender._id }, { $inc: { balance: -amt } }, { session })
      await User.updateOne({ _id: target._id }, { $inc: { balance: amt }  }, { session })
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

// GET /api/admin/users/:id/credit-history?page=1&limit=20
export const creditHistory = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50,  parseInt(req.query.limit, 10) || 20)
  const id    = req.params.id

  const [items, total] = await Promise.all([
    CreditTransaction.find({ $or: [{ from: id }, { to: id }] })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('from', 'username role')
      .populate('to',   'username role')
      .lean(),
    CreditTransaction.countDocuments({ $or: [{ from: id }, { to: id }] }),
  ])

  res.json({ success: true, items, page, pages: Math.ceil(total / limit), total })
})
