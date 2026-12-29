import Bonus from '../models/Bonus.model.js'
import BonusClaim from '../models/BonusClaim.model.js'
import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { creditBalance } from '../services/wallet.service.js'

// ─────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────

// GET /api/admin/bonuses
export const listBonuses = asyncHandler(async (req, res) => {
  const bonuses = await Bonus.find().sort({ createdAt: -1 }).lean()

  // Attach claim count to each bonus
  const counts = await BonusClaim.aggregate([
    { $group: { _id: '$bonus', total: { $sum: 1 }, claimed: { $sum: { $cond: [{ $eq: ['$status','claimed'] }, 1, 0] } } } }
  ])
  const countMap = {}
  counts.forEach(c => { countMap[c._id.toString()] = c })

  const enriched = bonuses.map(b => ({
    ...b,
    _claimTotal:   countMap[b._id.toString()]?.total   ?? 0,
    _claimClaimed: countMap[b._id.toString()]?.claimed ?? 0,
  }))

  res.json({ success: true, bonuses: enriched })
})

// POST /api/admin/bonuses
export const createBonus = asyncHandler(async (req, res) => {
  const { title, description, amount, requiredDeposit, targetType, targetUsers, expiresAt } = req.body || {}

  if (!title) throw new ApiError(400, 'Title is required')
  if (!amount || amount < 1) throw new ApiError(400, 'Amount must be at least 1')

  const bonus = await Bonus.create({
    title: title.trim(),
    description: description?.trim() || '',
    amount: Number(amount),
    requiredDeposit: Number(requiredDeposit) || 0,
    targetType: targetType === 'specific' ? 'specific' : 'all',
    targetUsers: targetType === 'specific' ? (targetUsers || []) : [],
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    isActive: true,
    createdBy: req.user._id,
  })

  res.status(201).json({ success: true, bonus })
})

// PATCH /api/admin/bonuses/:id
export const updateBonus = asyncHandler(async (req, res) => {
  const bonus = await Bonus.findById(req.params.id)
  if (!bonus) throw new ApiError(404, 'Bonus not found')

  const { title, description, amount, requiredDeposit, targetType, targetUsers, expiresAt, isActive } = req.body || {}
  if (title !== undefined)          bonus.title           = title.trim()
  if (description !== undefined)    bonus.description     = description.trim()
  if (amount !== undefined)         bonus.amount          = Number(amount)
  if (requiredDeposit !== undefined) bonus.requiredDeposit = Number(requiredDeposit)
  if (targetType !== undefined)     bonus.targetType      = targetType
  if (targetUsers !== undefined)    bonus.targetUsers     = targetUsers
  if (expiresAt !== undefined)      bonus.expiresAt       = expiresAt ? new Date(expiresAt) : null
  if (isActive !== undefined)       bonus.isActive        = isActive

  await bonus.save()
  res.json({ success: true, bonus })
})

// DELETE /api/admin/bonuses/:id
export const deleteBonus = asyncHandler(async (req, res) => {
  const bonus = await Bonus.findByIdAndDelete(req.params.id)
  if (!bonus) throw new ApiError(404, 'Bonus not found')
  await BonusClaim.deleteMany({ bonus: bonus._id })
  res.json({ success: true, message: 'Bonus deleted' })
})

// ─────────────────────────────────────────────────────────
// USER — public (requires auth)
// ─────────────────────────────────────────────────────────

// GET /api/bonuses/my  — bonuses available to this user (unclaimed tab)
export const myBonuses = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const now    = new Date()

  // Active bonuses for this user (all or specific)
  const bonuses = await Bonus.find({
    isActive: true,
    $or: [
      { targetType: 'all' },
      { targetType: 'specific', targetUsers: userId },
    ],
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } },
    ],
  }).lean()

  // Which ones has this user already claimed?
  const claims = await BonusClaim.find({ user: userId }).lean()
  const claimedSet = new Set(claims.map(c => c.bonus.toString()))

  const result = bonuses.map(b => ({
    ...b,
    _claimed: claimedSet.has(b._id.toString()),
  }))

  res.json({ success: true, bonuses: result })
})

// POST /api/bonuses/:id/claim  — user claims a bonus
export const claimBonus = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const bonus  = await Bonus.findById(req.params.id)
  if (!bonus || !bonus.isActive) throw new ApiError(404, 'Bonus not found or inactive')

  // Check expiry
  if (bonus.expiresAt && bonus.expiresAt < new Date()) throw new ApiError(400, 'Bonus has expired')

  // Check target
  if (bonus.targetType === 'specific' && !bonus.targetUsers.some(u => u.toString() === userId.toString())) {
    throw new ApiError(403, 'This bonus is not available for your account')
  }

  // Check if already claimed
  const existing = await BonusClaim.findOne({ bonus: bonus._id, user: userId })
  if (existing) throw new ApiError(400, 'You have already claimed this bonus')

  // Check required deposit if set
  if (bonus.requiredDeposit > 0) {
    const totalDeposited = await Transaction.aggregate([
      { $match: { user: userId, type: 'deposit', status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ])
    const deposited = totalDeposited[0]?.total ?? 0
    if (deposited < bonus.requiredDeposit) {
      throw new ApiError(400, `You need to deposit at least PKR ${bonus.requiredDeposit.toLocaleString()} to claim this bonus`)
    }
  }

  // Create claim record
  await BonusClaim.create({ bonus: bonus._id, user: userId, amount: bonus.amount, status: 'claimed', claimedAt: new Date() })

  // Credit balance
  const balanceAfter = await creditBalance(userId, bonus.amount)

  // Record as transaction
  await Transaction.create({
    user: userId,
    type: 'bonus',
    method: 'admin',
    status: 'approved',
    amount: bonus.amount,
    adminNote: `Bonus: ${bonus.title}`,
    balanceAfter,
  })

  res.json({ success: true, message: `Bonus claimed! PKR ${bonus.amount.toLocaleString()} added to your balance`, balanceAfter })
})
