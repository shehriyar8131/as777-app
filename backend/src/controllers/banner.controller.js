import Banner from '../models/Banner.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import cloudinary from '../config/cloudinary.js'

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

// POST /api/admin/banners  — multipart/form-data with file
export const createBanner = asyncHandler(async (req, res) => {
  // req.file is set by multer-cloudinary when a file is uploaded
  const imageUrl   = req.file?.path || req.body.imageUrl
  const publicId   = req.file?.filename || null

  if (!imageUrl) throw new ApiError(400, 'Image is required')

  const banner = await Banner.create({
    title:    req.body.title    || '',
    imageUrl,
    publicId,
    link:     req.body.link     || '',
    order:    Number(req.body.order) || 0,
    isActive: req.body.isActive !== 'false',
  })
  res.status(201).json({ success: true, banner })
})

// PATCH /api/admin/banners/:id
export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id)
  if (!banner) throw new ApiError(404, 'Banner not found')

  // If new file uploaded, delete old one from Cloudinary
  if (req.file) {
    if (banner.publicId) {
      await cloudinary.uploader.destroy(banner.publicId).catch(() => {})
    }
    banner.imageUrl = req.file.path
    banner.publicId = req.file.filename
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

  // Remove from Cloudinary
  if (banner.publicId) {
    await cloudinary.uploader.destroy(banner.publicId).catch(() => {})
  }

  res.json({ success: true, message: 'Banner deleted' })
})
