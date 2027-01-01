import mongoose from 'mongoose'
import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import CreditTransaction from '../models/CreditTransaction.model.js'
import SiteSettings from '../models/SiteSettings.model.js'
import Feedback from '../models/Feedback.model.js'
import ChatMessage from '../models/ChatMessage.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'
import { triggerReferralBonus } from './referralBonus.controller.js'
import { pushNotification } from '../services/notification.service.js'

const randBonus = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// ─────────────────────────────────────────────────────────
// PENDING TRANSACTIONS
// ─────────────────────────────────────────────────────────
export const listPending = asyncHandler(async (req, res) => {
  const type = req.query.type === 'withdraw' ? 'withdraw' : 'deposit'
  const items = await Transaction.find({ type, status: 'pending' })
    .sort({ createdAt: 1 })
    .populate('user', 'username phone withdrawAccounts')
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

  // First deposit bonus
  try {
    const cfg = await SiteSettings.getSingleton()
    if (cfg.firstDepositBonusEnabled && cfg.firstDepositBonusAmount > 0) {
      const prevDeposits = await Transaction.countDocuments({
        user: tx.user, type: 'deposit', status: 'approved', _id: { $ne: tx._id },
      })
      if (prevDeposits === 0) {
        const amount = cfg.firstDepositBonusAmount
        await creditBalance(tx.user, amount)
        await Transaction.create({
          user: tx.user, type: 'bonus', method: 'admin',
          status: 'approved', amount,
          adminNote: 'First deposit bonus',
        })
      }
    }
  } catch { /* non-fatal */ }

  // Referral deposit bonus — trigger for referrer
  try {
    await triggerReferralBonus(tx._id, tx.user, tx.amount)
  } catch { /* non-fatal */ }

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

  // user notification — withdrawal approved
  await pushNotification({
    userId:  tx.user,
    type:    'withdraw',
    title:   'Withdrawal approved',
    message: `✅ Your withdrawal of Rs ${tx.amount.toLocaleString()} has been approved!`,
    meta:    String(tx._id),
  })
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

  // user notification — withdrawal rejected (amount refunded)
  await pushNotification({
    userId:  tx.user,
    type:    'withdraw',
    title:   'Withdrawal rejected',
    message: `❌ Your withdrawal of Rs ${tx.amount.toLocaleString()} was rejected — amount refunded.${note ? ' Reason: ' + note : ''}`,
    meta:    String(tx._id),
  })
})

// ─────────────────────────────────────────────────────────
// BADGE COUNTS  GET /api/admin/counts
// Everything the admin sidebar badges + polls need:
// pending withdrawals, unhandled feedback, unread support chats.
// ─────────────────────────────────────────────────────────
export const adminCounts = asyncHandler(async (req, res) => {
  const [pendingWithdrawals, unhandledFeedback, unreadChats] = await Promise.all([
    Transaction.countDocuments({ type: 'withdraw', status: 'pending' }),
    Feedback.countDocuments({ handled: false }),
    ChatMessage.countDocuments({ sender: 'user', readByAdmin: false }),
  ])
  res.json({
    success: true,
    counts: { pendingWithdrawals, unhandledFeedback, unreadChats },
  })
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
      // Credit = limit/chip only. Does NOT touch real balance.
      await User.updateOne(
        { _id: target._id },
        { $inc: { creditReceived: amt, creditRemaining: amt } },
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
    if (creditRem <= 0)
      throw new ApiError(400, 'User has no credit remaining to withdraw')
    if (amt > creditRem)
      throw new ApiError(400, `Max withdrawable credit is PKR ${creditRem.toLocaleString()}`)

    // Credit withdraw = take back limit only. Balance is NOT affected.
    await User.updateOne(
      { _id: target._id },
      { $inc: { creditReceived: -amt, creditRemaining: -amt } }
    )

    // Restore sender's creditRemaining if not main_account
    const sender = await User.findById(req.user._id)
    if (sender && sender.role !== 'main_account') {
      await User.updateOne({ _id: sender._id }, { $inc: { creditRemaining: amt } })
    }

  } else {
    // Cash withdraw — only from real balance, credit is separate
    const bal = target.balance ?? 0
    if (bal <= 0)
      throw new ApiError(400, 'User has no real cash balance to withdraw. Use Credit Withdraw to recall credit.')
    if (amt > bal)
      throw new ApiError(400, `Max withdrawable cash is PKR ${bal.toLocaleString()}`)

    await User.updateOne({ _id: target._id }, { $inc: { balance: -amt } })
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

// GET /api/admin/users/:id/withdraw-accounts
export const getUserWithdrawAccounts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('username withdrawAccounts').lean()
  if (!user) throw new ApiError(404, 'User not found')
  res.json({ success: true, username: user.username, accounts: user.withdrawAccounts || [] })
})

// ─────────────────────────────────────────────────────────
// WITHDRAW PIN MANAGEMENT (admin view / edit / delete)
// ─────────────────────────────────────────────────────────

// GET /api/admin/users/:id/withdraw-pin
// Returns hasPin flag + plain-text PIN (stored in withdrawPin field for admin visibility)
export const getUserWithdrawPin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('+withdrawPassword +withdrawPin')
    .lean()
  if (!user) throw new ApiError(404, 'User not found')
  res.json({
    success:  true,
    hasPin:   !!user.withdrawPassword,
    pin:      user.withdrawPin || null,   // plain text for admin
    username: user.username,
  })
})

// PATCH /api/admin/users/:id/withdraw-pin  { pin: "123456" }
export const setUserWithdrawPin = asyncHandler(async (req, res) => {
  const { pin } = req.body || {}
  if (!pin || !/^[0-9]{6}$/.test(String(pin))) {
    throw new ApiError(400, 'PIN must be exactly 6 digits')
  }
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  user.withdrawPassword = String(pin)   // pre-save hook will bcrypt it
  user.withdrawPin      = String(pin)   // plain text saved for admin view
  await user.save()
  res.json({ success: true, message: 'Withdraw PIN updated' })
})

// DELETE /api/admin/users/:id/withdraw-pin
export const deleteUserWithdrawPin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  user.withdrawPassword = undefined
  user.withdrawPin      = undefined
  await user.save()
  res.json({ success: true, message: 'Withdraw PIN removed' })
})

// ─────────────────────────────────────────────────────────
// REFERRAL TREE  GET /api/admin/users/:id/tree
// Returns the full referral tree rooted at :id (recursive, max 6 levels)
// ─────────────────────────────────────────────────────────
export const getReferralTree = asyncHandler(async (req, res) => {
  const MAX_DEPTH = 6

  // Build tree recursively using aggregation per level
  async function buildTree(userId, depth) {
    if (depth > MAX_DEPTH) return []
    const children = await User.find({ referredBy: userId })
      .select('_id username phone role isActive referralCount balance createdAt')
      .lean()
    const result = []
    for (const child of children) {
      const grandChildren = await buildTree(child._id, depth + 1)
      // count total descendants
      const countDescendants = (nodes) =>
        nodes.reduce((acc, n) => acc + 1 + countDescendants(n.children || []), 0)
      result.push({
        ...child,
        children: grandChildren,
        totalDescendants: countDescendants(grandChildren),
      })
    }
    return result
  }

  const root = await User.findById(req.params.id)
    .select('_id username phone role isActive referralCount balance createdAt')
    .lean()
  if (!root) throw new ApiError(404, 'User not found')

  const children = await buildTree(root._id, 1)
  const countAll = (nodes) =>
    nodes.reduce((acc, n) => acc + 1 + countAll(n.children || []), 0)

  res.json({
    success: true,
    tree: {
      ...root,
      children,
      totalDescendants: countAll(children),
    },
  })
})
