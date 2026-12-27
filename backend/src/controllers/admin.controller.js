import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { debitBalance, creditBalance } from '../services/wallet.service.js'

/* ── Downline scoping ─────────────────────────────────────
 * main_account / admin : see every account EXCEPT main_account rows
 *                        and their own row.
 * company / agent      : see only the accounts they created
 *                        (their downline). Their own row, the main
 *                        account and other companies/agents never appear.
 * ──────────────────────────────────────────────────────── */
const DOWNLINE_ROLES = ['company', 'agent']
const isScopedReq = (req) => DOWNLINE_ROLES.includes(req.user.role)

const userListFilter = (req) =>
  isScopedReq(req)
    ? { createdBy: req.user._id }
    : { role: { $ne: 'main_account' }, _id: { $ne: req.user._id } }

// Ids of accounts inside the requester's downline (null = unrestricted)
const downlineIds = async (req) => {
  if (!isScopedReq(req)) return null
  const rows = await User.find({ createdBy: req.user._id }).select('_id').lean()
  return rows.map((r) => r._id)
}

// Fail unless the target account belongs to the requester's downline
const assertDownline = async (req, userId) => {
  if (!isScopedReq(req)) return
  const owned = await User.exists({ _id: userId, createdBy: req.user._id })
  if (!owned) throw new ApiError(403, 'This account is not in your downline')
}

// Transaction ownership constraint for company accounts (empty = unrestricted)
const ownershipFilter = (ids) => (ids ? { user: { $in: ids } } : {})

// GET /api/admin/pending?type=deposit|withdraw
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

// Atomically claim a pending transaction so two admins cannot double-process it
const claimTransaction = (id, type, status, adminId, extra = {}) =>
  Transaction.findOneAndUpdate(
    { _id: id, type, status: 'pending', ...extra },
    { status, processedBy: adminId },
    { new: true }
  )

// PATCH /api/admin/deposit/:id/approve
export const approveDeposit = asyncHandler(async (req, res) => {
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'deposit', 'approved', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')

  const balance = await creditBalance(tx.user, tx.amount)
  tx.balanceAfter = balance
  await tx.save()

  res.json({ success: true, message: 'Deposit approved', transaction: tx })
})

// PATCH /api/admin/deposit/:id/reject
export const rejectDeposit = asyncHandler(async (req, res) => {
  const { note } = req.body || {}
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'deposit', 'rejected', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending deposit not found')

  tx.adminNote = note
  await tx.save()

  res.json({ success: true, message: 'Deposit rejected', transaction: tx })
})

// PATCH /api/admin/withdraw/:id/approve
// Funds were already debited when the request was created.
export const approveWithdraw = asyncHandler(async (req, res) => {
  const extra = ownershipFilter(await downlineIds(req))
  const tx = await claimTransaction(req.params.id, 'withdraw', 'approved', req.user._id, extra)
  if (!tx) throw new ApiError(404, 'Pending withdrawal not found')

  const user = await User.findById(tx.user).select('balance')
  tx.balanceAfter = user?.balance ?? null
  await tx.save()

  res.json({ success: true, message: 'Withdrawal approved', transaction: tx })
})

// PATCH /api/admin/withdraw/:id/reject  -> refund the held amount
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

// GET /api/admin/users?page=1&limit=20&company=<id>
// ?company= lists that company/agent account's downline (admin / main account only)
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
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

  res.json({ success: true, users, page, pages: Math.ceil(total / limit), total })
})

// PATCH /api/admin/users/:id/status  { isActive: true|false }
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body || {}
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false')

  await assertDownline(req, req.params.id)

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

  // WhatsApp number is compulsory for every account created from the panel
  if (!phone || !/^[0-9]{10,15}$/.test(phone.trim())) {
    throw new ApiError(400, 'WhatsApp number is required (10-15 digits)')
  }

  // Who may create which account type:
  //   main_account / admin : user, agent, company, admin
  //   company              : user, agent   (agents can carry a downline share)
  //   agent                : user only
  const creatableByRole = {
    main_account: ['user', 'agent', 'company', 'admin'],
    admin:        ['user', 'agent', 'company', 'admin'],
    company:      ['user', 'agent'],
    agent:        ['user'],
  }
  const creatable = creatableByRole[req.user.role] || ['user']
  if (!creatable.includes(accountType)) {
    throw new ApiError(403, 'You cannot create this account type')
  }
  const role = accountType

  const share = ['company', 'agent'].includes(role)
    ? Math.min(100, Math.max(0, Number(sharePercent) || 0))
    : 0

  const user = await User.create({
    username:     username.trim(),
    password,
    phone:        phone.trim(),
    role,
    sharePercent: share,
    isActive:     true,
    createdBy:    req.user._id,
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
