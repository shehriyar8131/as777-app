import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // deposit | withdraw | bonus | refund | adjustment
  type: {
    type: String,
    enum: ['deposit', 'withdraw', 'bonus', 'refund', 'adjustment'],
    required: true,
  },
  // pending -> approved / rejected
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [1, 'Minimum amount is 1'],
  },
  // upi | bank | usdt | admin | jazzcash | easypaisa
  method: {
    type: String,
    enum: ['upi', 'bank', 'usdt', 'admin', 'jazzcash', 'easypaisa'],
    default: 'upi',
  },
  // UTR / reference number given by the user
  reference: {
    type: String,
    trim: true,
    maxlength: 100,
  },
  adminNote: {
    type: String,
    trim: true,
    maxlength: 300,
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  balanceAfter: Number,
}, {
  timestamps: true,
})

// Admin listing usually filters status + sorts by newest
transactionSchema.index({ status: 1, createdAt: -1 })

const Transaction = mongoose.model('Transaction', transactionSchema)
export default Transaction
