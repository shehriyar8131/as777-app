import mongoose from 'mongoose'

/*
  Ek record = ek referral bonus jo referrer ke liye pending/claimed hai.
  referrer     = jo user invite kiya (bonus pane wala)
  referredUser = jo naya user tha (jisne deposit ki)
  depositTxId  = wo specific deposit transaction (unique — no double-trigger)
*/
const referralBonusClaimSchema = new mongoose.Schema({
  referrer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  referredUser:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  depositTxId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', required: true },
  depositAmount: { type: Number, required: true },
  bonusAmount:   { type: Number, required: true },
  showMin:       { type: Number, default: 0 },
  showMax:       { type: Number, default: 0 },
  status:        { type: String, enum: ['unclaimed', 'claimed'], default: 'unclaimed' },
  claimedAt:     { type: Date, default: null },
}, { timestamps: true })

// prevent duplicate trigger on same deposit
referralBonusClaimSchema.index({ depositTxId: 1 }, { unique: true })

const ReferralBonusClaim = mongoose.model('ReferralBonusClaim', referralBonusClaimSchema)
export default ReferralBonusClaim
