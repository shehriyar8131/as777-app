import mongoose from 'mongoose'

// A bonus admin can issue to any/all users at any time.
// targetType: 'all' = every user gets it, 'specific' = only listed user IDs
const bonusSchema = new mongoose.Schema({
  title:          { type: String, required: true, trim: true, maxlength: 100 },
  description:    { type: String, trim: true, maxlength: 300, default: '' },
  amount:         { type: Number, required: true, min: 1 },      // PKR bonus amount
  requiredDeposit:{ type: Number, default: 0, min: 0 },          // optional — 0 means no deposit needed
  targetType:     { type: String, enum: ['all', 'specific'], default: 'all' },
  targetUsers:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  expiresAt:      { type: Date, default: null },                  // null = never expires
  isActive:       { type: Boolean, default: true },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

bonusSchema.index({ isActive: 1, createdAt: -1 })

const Bonus = mongoose.model('Bonus', bonusSchema)
export default Bonus
