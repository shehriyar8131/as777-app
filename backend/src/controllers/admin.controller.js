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
// ─────────────────────────────────────────────────────────

/* Column definitions (all from user's perspective):
 *
 *  Credit (= creditReceived)  : total credit ever given to this user by admin
 *  Balance                    : current wallet balance (can be from credit or real cash)
 *  Client P/L                 : net real cash: approved deposits - approved withdrawals
 *  Share                      : sharePercent field
 *  Exposure                   : how much of the given credit is "at risk" = balance
 *                               (because the user can withdraw up to their balance)
 *                               Simpler: Exposure = creditReceived - creditRemaining
 *                               i.e. credit the user has already "used" (spent or transferred)
 *  Available Balance          : creditRemaining (what admin can still take back)
 *
 * Why credit withdraw was failing:
 *   The check was (creditRemaining < amt) which is correct but we also need to
 *   reduce creditReceived so the history is accurate.
 *   Fixed: credit-withdraw reduces BOTH creditReceived and creditRemaining by amt,
 *   but only if amt <= creditRemaining (unused credit).
 *   This makes Credit Received show the NET credit still active.
 */

export const listUsers = asyncHandler(async (req, res) => {
  const page   = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit  = Math.min(100, parseInt(req.query.limit, 10) || 50)
  const search = req.query.search?.trim() || ''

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

  // Client P/L per user = approved deposits − approved withdrawals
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

  // Totals across all users (not just current page)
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
  const totalCash = (totalAgg[0]?.deposits ?? 0) - (totalAgg[0]?.withdrawals ?? 0)

  const totalCreditAgg = await User.aggregate([
    { $match: { role: { $ne: 'main_account' } } },
    { $group: {
      _id: null,
      cr:  { $sum: '$creditReceived'  },
      rem: { $sum: '$creditRemaining' },
      bal: { $sum: '$balance'         },
    }},
  ])
  const totals = {
    creditReceived:  totalCreditAgg[0]?.cr  ?? 0,
    creditRemaining: totalCreditAgg[0]?.rem ?? 0,
    balance:         totalCreditAgg[0]?.bal ?? 0,
    cash:            totalCash,
  }

  const enriched = users.map((u) => {
    const id   = u._id.toString()
    const cash = cashMap[id] ?? 0

    // Exposure = credit used by this user = creditReceived - creditRemaining
    // e.g. gave 10,000 credit, 7,000 remaining → 3,000 exposure (used/at risk)
    const exposure = (u.creditReceived ?? 0) - (u.creditRemaining ?? 0)

    // Available Balance = creditRemaining (what admin can still recall)
    const availableBalance = u.creditRemaining ?? 0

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

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.role === 'main_account') throw new ApiError(403, 'Cannot delete main account')

  // Delete user's transactions too so ledger stays clean
  await Transaction.deleteMany({ user: user._id })
  await CreditTransaction.deleteMany({ $or: [{ from: user._id }, { to: user._id }] })
  await User.deleteOne({ _id: user._id })

  res.json({ success: true, message: `User "${user.username}" deleted` })
})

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
//
// credit deposit  → creditReceived++, creditRemaining++  (give credit limit)
// cash   deposit  → user balance++                        (give real money)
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
      // main_account has unlimited credit (no deduction)
      if (sender.role !== 'main_account') {
        if ((sender.creditRemaining ?? 0) < amt)
          throw new ApiError(400, 'Insufficient credit remaining')
        await User.updateOne({ _id: sender._id }, { $inc: { creditRemaining: -amt } }, { session })
      }
      // Credit deposit: increases credit fields AND actual balance
      // so the user can play/withdraw with the credited amount
      await User.updateOne(
        { _id: target._id },
        { $inc: { creditReceived: amt, creditRemaining: amt, balance: amt } },
        { session }
      )
    } else {
      // Cash: debit sender, credit target
      if (sender.role !== 'main_account' && sender.balance < amt)
        throw new ApiError(400, 'Insufficient cash balance')
      if (sender.role !== 'main_account')
        await User.updateOne({ _id: sender._id }, { $inc: { balance: -amt } }, { session })
      await User.updateOne({ _id: target._id }, { $inc: { balance: amt } }, { session })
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

// ─────────────────────────────────────────────────────────
// CREDIT / CASH WITHDRAW  (take back from user)
// POST /api/admin/users/:id/credit-withdraw
// body: { withdrawType: 'credit'|'cash', amount, note }
//
// credit withdraw → reduces creditReceived AND creditRemaining by amt
//                   (only possible if amt <= creditRemaining i.e. unused credit)
// cash   withdraw → reduces user's balance by amt
// ─────────────────────────────────────────────────────────
export const creditWithdraw = asyncHandler(async (req, res) => {
  const { withdrawType = 'credit', amount, note } = req.body || {}
  const amt = Number(amount)

  if (!['credit', 'cash'].includes(withdrawType))
    throw new ApiError(400, 'withdrawType must be "credit" or "cash"')
  if (!Number.isFinite(amt) || amt <= 0)
    throw new ApiError(400, 'Amount must be a positive number')

  const target = await User.findById(req.params.id)
  if (!target) throw new ApiError(404, 'User not found')

  if (withdrawType === 'credit') {
    const creditRem = target.creditRemaining ?? 0
    const balance   = target.balance ?? 0
    // Withdrawable = how much credit is still in the user's balance
    // (can't take back credit the user has already spent)
    const withdrawable = Math.min(creditRem, balance)
    if (withdrawable <= 0)
      throw new ApiError(400, `No credit available to withdraw. creditRemaining: PKR ${creditRem.toLocaleString()}, balance: PKR ${balance.toLocaleString()}`)
    if (amt > withdrawable)
      throw new ApiError(400, `Max withdrawable credit is PKR ${withdrawable.toLocaleString()} (creditRemaining: ${creditRem.toLocaleString()}, balance: ${balance.toLocaleString()})`)

    await User.updateOne(
      { _id: target._id },
      { $inc: { creditReceived: -amt, creditRemaining: -amt, balance: -amt } }
    )

    // Restore sender's creditRemaining if not main_account
    const sender = await User.findById(req.user._id)
    if (sender && sender.role !== 'main_account') {
      await User.updateOne({ _id: sender._id }, { $inc: { creditRemaining: amt } })
    }

  } else {
    // Cash withdraw — use balance first, then cover from credit if needed
    const bal       = target.balance        ?? 0
    const creditRem = target.creditRemaining ?? 0
    const totalAvail = bal + creditRem        // combined withdrawable

    if (totalAvail <= 0)
      throw new ApiError(400, 'User has no balance or credit to withdraw')
    if (amt > totalAvail)
      throw new ApiError(400, `Max withdrawable is PKR ${totalAvail.toLocaleString()} (balance: ${bal.toLocaleString()} + credit: ${creditRem.toLocaleString()})`)

    // Deduct from balance first, then from credit if balance runs short
    const fromBalance = Math.min(bal, amt)
    const fromCredit  = amt - fromBalance

    const inc = { balance: -fromBalance }
    if (fromCredit > 0) {
      inc.creditReceived  = -fromCredit
      inc.creditRemaining = -fromCredit
    }
    await User.updateOne({ _id: target._id }, { $inc: inc })
  }

  const tAfter = await User.findById(target._id)
    .select('creditReceived creditRemaining balance').lean()

  const ctx = await CreditTransaction.create({
    from: target._id,            // direction: going from user back to admin
    to:   req.user._id,
    type: withdrawType,
    amount: -amt,                // negative = withdrawal
    note:   note || `${withdrawType} withdrawn by admin`,
    toCreditAfter:    tAfter.creditRemaining,
    toBalanceAfter:   tAfter.balance,
  })

  res.status(201).json({ success: true, transaction: ctx })
})

// GET /api/admin/users/:id/credit-history
export const creditHistory = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 20)
  const id    = req.params.id

  const [items, total] = await Promise.all([
    CreditTransaction.find({ $or: [{ from: id }, { to: id }] })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .populate('from', 'username role').populate('to', 'username role').lean(),
    CreditTransaction.countDocuments({ $or: [{ from: id }, { to: id }] }),
  ])

  res.json({ success: true, items, page, pages: Math.ceil(total / limit), total })
})
