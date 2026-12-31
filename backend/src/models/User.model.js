import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import validator from 'validator'

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters'],
  },
  phone: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  withdrawPassword: {
    type: String,
    select: false,
  },
  // Plain PIN stored for admin visibility (separate from hashed withdrawPassword)
  withdrawPin: {
    type: String,
    select: false,
  },
  // Receiving accounts for withdrawal (JazzCash / Easypaisa / Bank)
  withdrawAccounts: {
    type: [
      {
        method:     { type: String, enum: ['jazzcash','easypaisa','bank'], required: true },
        number:     { type: String, required: true, trim: true, maxlength: 30 },
        name:       { type: String, trim: true, maxlength: 60, default: '' },
        bankName:   { type: String, trim: true, maxlength: 60, default: '' }, // only for bank
      }
    ],
    default: [],
  },
  balance: {
    type: Number,
    default: 0,
    min: 0,
  },
  points: {
    type: Number,
    default: 0,
    min: 0,
  },
  vipLevel: {
    type: Number,
    default: 0,
    min: 0,
    max: 15,
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  // Downline owner: which admin/company account created this account.
  // Company accounts only see/manage accounts they created themselves.
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
  referralCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  role: {
    type: String,
    enum: ['user', 'agent', 'company', 'admin', 'main_account'],
    default: 'user',
  },
  // Downline share percentage (0-100), used by role=company and role=agent
  sharePercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  // Credit system —————————————————————————————
  // Total credit ever received from upline (cumulative, never decreases)
  creditReceived: { type: Number, default: 0, min: 0 },
  // Credit currently available to distribute to downline
  creditRemaining: { type: Number, default: 0, min: 0 },
  lastLogin: Date,
}, {
  timestamps: true,
})

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Hash withdraw password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('withdrawPassword') || !this.withdrawPassword) return next()
  this.withdrawPassword = await bcrypt.hash(this.withdrawPassword, 12)
  next()
})

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Compare withdraw password
userSchema.methods.compareWithdrawPassword = async function (candidate) {
  return bcrypt.compare(candidate, this.withdrawPassword)
}

// Generate referral code
userSchema.pre('save', function (next) {
  if (!this.referralCode) {
    this.referralCode = this.username.toUpperCase().slice(0, 4) +
      Math.random().toString(36).substring(2, 6).toUpperCase()
  }
  next()
})

const User = mongoose.model('User', userSchema)
export default User
