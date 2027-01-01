import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  message: {
    type: String,
    required: [true, 'Feedback message is required'],
    trim: true,
    minlength: [3, 'Message too short'],
    maxlength: [1000, 'Message cannot exceed 1000 characters'],
  },
  handled: {
    type: Boolean,
    default: false,
    index: true,
  },
}, {
  timestamps: true,
})

feedbackSchema.index({ createdAt: -1 })

const Feedback = mongoose.model('Feedback', feedbackSchema)
export default Feedback
