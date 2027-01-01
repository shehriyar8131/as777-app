import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema({
  // The regular user in this conversation (admin is always the other side)
  roomUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // who sent this message: 'user' | 'admin'
  sender: {
    type: String,
    enum: ['user', 'admin'],
    required: true,
  },
  // 'text' | 'image' | 'voice'
  type: {
    type: String,
    enum: ['text', 'image', 'voice'],
    default: 'text',
  },
  text: { type: String, trim: true, maxlength: 2000 },
  // Cloudinary / data-URL for image or voice
  fileUrl:      { type: String },
  fileMimeType: { type: String },   // e.g. audio/webm, image/jpeg
  // read receipt — has admin read messages sent by user?
  readByAdmin: { type: Boolean, default: false },
  // has user read messages sent by admin?
  readByUser: { type: Boolean, default: false },
}, {
  timestamps: true,
})

chatMessageSchema.index({ roomUser: 1, createdAt: 1 })

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)
export default ChatMessage
