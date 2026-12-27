import mongoose from 'mongoose'

// Tracks every credit/cash transfer between upline → downline accounts.
// type='credit' : upline sends credit limit to downline (creditReceived ++)
// type='cash'   : upline sends real cash balance to downline (balance ++)
const creditTxSchema = new mongoose.Schema({
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['credit', 'cash'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  note: { type: String, trim: true, maxlength: 300 },
  // snapshot after transfer
  fromCreditAfter:    Number,
  toCreditAfter:      Number,
  fromBalanceAfter:   Number,
  toBalanceAfter:     Number,
}, { timestamps: true })

creditTxSchema.index({ from: 1, createdAt: -1 })
creditTxSchema.index({ to: 1, createdAt: -1 })

const CreditTransaction = mongoose.model('CreditTransaction', creditTxSchema)
export default CreditTransaction
