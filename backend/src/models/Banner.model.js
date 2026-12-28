import mongoose from 'mongoose'

const bannerSchema = new mongoose.Schema({
  title:    { type: String, trim: true, maxlength: 100 },
  imageUrl: { type: String, required: true, trim: true },
  publicId: { type: String, default: null },   // Cloudinary public_id for deletion
  link:     { type: String, trim: true, default: '' },
  order:    { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

bannerSchema.index({ isActive: 1, order: 1 })

const Banner = mongoose.model('Banner', bannerSchema)
export default Banner
