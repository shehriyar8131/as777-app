import ReferralBonusSettings from '../models/ReferralBonus.model.js'
import ReferralBonusClaim    from '../models/ReferralBonusClaim.model.js'
import Transaction           from '../models/Transaction.model.js'
import User                  from '../models/User.model.js'
import SiteSettings          from '../models/SiteSettings.model.js'
import ApiError              from '../utils/apiError.js'
import asyncHandler          from '../utils/asyncHandler.js'
import { creditBalance }     from '../services/wallet.service.js'

// ─────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────

// GET /api/admin/referral-bonus-settings
export const getRefBonusSettings = asyncHandler(async (req, res) => {
  const settings = await ReferralBonusSettings.getSingleton()
  res.json({ success: true, settings })
})

// PATCH /api/admin/referral-bonus-settings
export const updateRefBonusSettings = asyncHandler(async (req, res) => {
  const settings = await ReferralBonusSettings.getSingleton()

  if (req.body.enabled !== undefined) {
    settings.enabled = Boolean(req.body.enabled)
  }

  if (Array.isArray(req.body.tiers)) {
    for (const t of req.body.tiers) {
      if (Number(t.minDeposit) < 0) throw new ApiError(400, 'minDeposit cannot be negative')
      if (Number(t.bonusAmount) < 1) throw new ApiError(400, 'bonusAmount must be at least 1')
      if (t.maxDeposit != null && Number(t.maxDeposit) <= Number(t.minDeposit)) {
        throw new ApiError(400, `maxDeposit must be greater than minDeposit`)
      }
    }
    settings.tiers = req.body.tiers.map(t => ({
      minDeposit:  Number(t.minDeposit)  || 0,
      maxDeposit:  t.maxDeposit != null && t.maxDeposit !== '' ? Number(t.maxDeposit) : null,
      bonusAmount: Number(t.bonusAmount) || 0,
      showMin:     Number(t.showMin)     || 0,
      showMax:     Number(t.showMax)     || 0,
    }))
  }

  await settings.save()
  res.json({ success: true, settings })
})

// ─────────────────────────────────────────────────────────
// INTERNAL — called right after a new user registers with a ref code
// referrerId = the referrer's _id, newUserId = new user's _id
// ─────────────────────────────────────────────────────────
export const triggerInviteBonus = async (referrerId, newUserId) => {
  try {
    const cfg = await SiteSettings.getSingleton()
    if (!cfg.inviteBonusEnabled || !cfg.inviteBonusAmount) return

    await ReferralBonusClaim.create({
      bonusType:    'invite',
      referrer:     referrerId,
      referredUser: newUserId,
      depositTxId:  null,
      depositAmount: 0,
      bonusAmount:  cfg.inviteBonusAmount,
      showMin:      cfg.inviteBonusShowMin || 0,
      showMax:      cfg.inviteBonusShowMax || 0,
      status:       'unclaimed',
    })
  } catch (err) {
    if (err.code !== 11000) console.error('[referralBonus] invite trigger error:', err.message)
  }
}

// ─────────────────────────────────────────────────────────
// INTERNAL — called after a deposit is approved
// ─────────────────────────────────────────────────────────
export const triggerReferralBonus = async (depositTxId, userId, depositAmount) => {
  try {
    const settings = await ReferralBonusSettings.getSingleton()
    if (!settings.enabled || !settings.tiers.length) return

    // Check if this user was referred by someone
    const user = await User.findById(userId).select('referredBy').lean()
    if (!user?.referredBy) return

    // Find matching tier
    const tier = settings.tiers.find(t => {
      const aboveMin = depositAmount >= t.minDeposit
      const belowMax = t.maxDeposit == null || depositAmount <= t.maxDeposit
      return aboveMin && belowMax
    })
    if (!tier) return

    // Create unclaimed record for referrer
    await ReferralBonusClaim.create({
      referrer:      user.referredBy,
      referredUser:  userId,
      depositTxId,
      depositAmount,
      bonusAmount:   tier.bonusAmount,
      showMin:       tier.showMin,
      showMax:       tier.showMax,
      status:        'unclaimed',
    })
  } catch (err) {
    if (err.code !== 11000) console.error('[referralBonus] trigger error:', err.message)
  }
}

// ─────────────────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────────────────

// GET /api/referral-bonuses/my
export const myReferralBonuses = asyncHandler(async (req, res) => {
  const claims = await ReferralBonusClaim.find({ referrer: req.user._id })
    .populate('referredUser', 'username')
    .sort({ createdAt: -1 })
    .lean()
  res.json({ success: true, claims })
})

// POST /api/referral-bonuses/:id/claim
export const claimReferralBonus = asyncHandler(async (req, res) => {
  const claim = await ReferralBonusClaim.findOne({
    _id:      req.params.id,
    referrer: req.user._id,
    status:   'unclaimed',
  })
  if (!claim) throw new ApiError(404, 'Bonus not found or already claimed')

  const balanceAfter = await creditBalance(req.user._id, claim.bonusAmount)

  claim.status    = 'claimed'
  claim.claimedAt = new Date()
  await claim.save()

  await Transaction.create({
    user:         req.user._id,
    type:         'bonus',
    method:       'admin',
    status:       'approved',
    amount:       claim.bonusAmount,
    adminNote:    claim.bonusType === 'invite'
      ? `Invite bonus — ${claim.referredUser} joined using your referral`
      : `Referral deposit bonus — friend deposited PKR ${claim.depositAmount.toLocaleString()}`,
    balanceAfter,
  })

  res.json({
    success: true,
    message: `Referral bonus claimed! PKR ${claim.bonusAmount.toLocaleString()} added`,
    balanceAfter,
  })
})
