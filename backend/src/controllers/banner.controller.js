import Banner from '../models/Banner.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import cloudinaryDefault, { hasCloudinary } from '../config/cloudinary.js'

const cloudinary = cloudinaryDefault

// Convert memory buffer to base64 data-URI (fallback when no Cloudinary)
const bufferToDataUri = (file) =>
  `data:${file.mimetype};base64,${file.buffer.toString('base64')}`

// GET /api/banners  — public
export const listPublic = asyncHandler(async (req, res) => {
  const banners = await Banner.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .select('title imageUrl link order')
    .lean()
  res.json({ success: true, banners })
})

// GET /api/admin/banners  — all banners
export const listAdmin = asyncHandler(async (req, res) => {
  const banners = await Banner.find()
    .sort({ order: 1, createdAt: 1 })
    .lean()
  res.json({ success: true, banners })
})

// Resolve image URL from uploaded file
const resolveImage = async (file, oldPublicId = null) => {
  if (!file) return null

  if (hasCloudinary && file.path) {
    // Cloudinary: file.path = secure_url, file.filename = public_id
    return { imageUrl: file.path, publicId: file.filename }
  }

  // Memory fallback: upload buffer to Cloudinary manually or use data-URI
  if (hasCloudinary && file.buffer) {
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'as777/banners', transformation: [{ width: 1200, height: 450, crop: 'fill', quality: 'auto' }] },
        (err, res) => { if (err) reject(err); else resolve(res) }
      ).end(file.buffer)
    })
    return { imageUrl: result.secure_url, publicId: result.public_id }
  }

  // No Cloudinary at all — store as base64 data-URI (dev only)
  return { imageUrl: bufferToDataUri(file), publicId: null }
}

// POST /api/admin/banners
export const createBanner = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Image is required')

  const img = await resolveImage(req.file)
  if (!img) throw new ApiError(400, 'Image upload failed')

  const banner = await Banner.create({
    title:    req.body.title  || '',
    imageUrl: img.imageUrl,
    publicId: img.publicId,
    link:     req.body.link   || '',
    order:    Number(req.body.order) || 0,
    isActive: req.body.isActive !== 'false',
  })
  res.status(201).json({ success: true, banner })
})

// PATCH /api/admin/banners/:id
export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id)
  if (!banner) throw new ApiError(404, 'Banner not found')

  if (req.file) {
    // Delete old image from Cloudinary if exists
    if (hasCloudinary && banner.publicId) {
      await cloudinary.uploader.destroy(banner.publicId).catch(() => {})
    }
    const img = await resolveImage(req.file)
    if (img) { banner.imageUrl = img.imageUrl; banner.publicId = img.publicId }
  }

  if (req.body.title    !== undefined) banner.title    = req.body.title
  if (req.body.link     !== undefined) banner.link     = req.body.link
  if (req.body.order    !== undefined) banner.order    = Number(req.body.order)
  if (req.body.isActive !== undefined) banner.isActive = req.body.isActive !== 'false'

  await banner.save()
  res.json({ success: true, banner })
})

// DELETE /api/admin/banners/:id
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id)
  if (!banner) throw new ApiError(404, 'Banner not found')
  if (hasCloudinary && banner.publicId) {
    await cloudinary.uploader.destroy(banner.publicId).catch(() => {})
  }
  res.json({ success: true, message: 'Banner deleted' })
})
