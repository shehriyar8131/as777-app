import mongoose from 'mongoose'

// In-app notifications for users.
// Scope (per product decision): ONLY live-chat support, withdrawal requests
// and feedback. Deposits/bonuses/etc. deliberately NOT notified here.
const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // chat | withdraw | feedback
  type: {
    type: String,
    enum: ['chat', 'withdraw', 'feedback'],
    required: true,
    index: true,
  },
  title: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  message: {
    type: String,
    trim: true,
    maxlength: 500,
    required: true,
  },
  // optional link target (e.g. transaction id for withdraw status)
  meta: { type: String, trim: true, maxlength: 120 },
  read: {
    type: Boolean,
    default: false,
    index: true,
  },
}, {
  timestamps: true,
})

notificationSchema.index({ user: 1, read: 1, createdAt: -1 })

const Notification = mongoose.model('Notification', notificationSchema)
export default Notification
