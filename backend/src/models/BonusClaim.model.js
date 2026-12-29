import mongoose from 'mongoose'

// Tracks which user has claimed which bonus (prevent double claim)
const bonusClaimSchema = new mongoose.Schema({
  bonus:  { type: mongoose.Schema.Types.ObjectId, ref: 'Bonus', required: true },
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'claimed'], default: 'pending' },
  claimedAt: { type: Date, default: null },
}, { timestamps: true })

bonusClaimSchema.index({ bonus: 1, user: 1 }, { unique: true })

const BonusClaim = mongoose.model('BonusClaim', bonusClaimSchema)
export default BonusClaim
