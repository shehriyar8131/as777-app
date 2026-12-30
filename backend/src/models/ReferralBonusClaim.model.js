import mongoose from 'mongoose'

/*
  Ek record = ek referral bonus jo referrer ke liye pending/claimed hai.

  bonusType:
    'invite'  = jab referred user register kare (invite bonus — no deposit needed)
    'deposit' = jab referred user deposit kare aur admin approve kare

  referrer     = jo user invite kiya (bonus pane wala)
  referredUser = jo naya user tha
  depositTxId  = sirf 'deposit' type ke liye (unique — no double-trigger)
*/
const referralBonusClaimSchema = new mongoose.Schema({
  bonusType:     { type: String, enum: ['invite', 'deposit'], default: 'deposit' },
  referrer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  referredUser:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  depositTxId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },
  depositAmount: { type: Number, default: 0 },
  bonusAmount:   { type: Number, required: true },
  showMin:       { type: Number, default: 0 },
  showMax:       { type: Number, default: 0 },
  status:        { type: String, enum: ['unclaimed', 'claimed'], default: 'unclaimed' },
  claimedAt:     { type: Date, default: null },
}, { timestamps: true })

// prevent duplicate deposit trigger on same deposit tx
referralBonusClaimSchema.index({ depositTxId: 1 }, { unique: true, sparse: true })
// prevent duplicate invite bonus for same referredUser
referralBonusClaimSchema.index({ bonusType: 1, referredUser: 1 }, { unique: true, sparse: false,
  partialFilterExpression: { bonusType: 'invite' } })

const ReferralBonusClaim = mongoose.model('ReferralBonusClaim', referralBonusClaimSchema)
export default ReferralBonusClaim
