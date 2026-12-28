import Banner from '../models/Banner.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'

// GET /api/banners  — public, returns active banners sorted by order
export const listPublic = asyncHandler(async (req, res) => {
  const banners = await Banner.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .select('title imageUrl link order')
    .lean()
  res.json({ success: true, banners })
})

// GET /api/admin/banners  — all banners for admin
export const listAdmin = asyncHandler(async (req, res) => {
  const banners = await Banner.find()
    .sort({ order: 1, createdAt: 1 })
    .lean()
  res.json({ success: true, banners })
})

// POST /api/admin/banners  { title, imageUrl, link, order, isActive }
export const createBanner = asyncHandler(async (req, res) => {
  const { title, imageUrl, link, order, isActive } = req.body || {}
  if (!imageUrl) throw new ApiError(400, 'Image URL is required')

  const banner = await Banner.create({
    title:    title    || '',
    imageUrl: imageUrl.trim(),
    link:     link     || '',
    order:    Number(order) || 0,
    isActive: isActive !== false,
  })
  res.status(201).json({ success: true, banner })
})

// PATCH /api/admin/banners/:id
export const updateBanner = asyncHandler(async (req, res) => {
  const { title, imageUrl, link, order, isActive } = req.body || {}
  const update = {}
  if (title     !== undefined) update.title     = title
  if (imageUrl  !== undefined) update.imageUrl  = imageUrl.trim()
  if (link      !== undefined) update.link      = link
  if (order     !== undefined) update.order     = Number(order)
  if (isActive  !== undefined) update.isActive  = isActive

  const banner = await Banner.findByIdAndUpdate(req.params.id, update, { new: true }).lean()
  if (!banner) throw new ApiError(404, 'Banner not found')
  res.json({ success: true, banner })
})

// DELETE /api/admin/banners/:id
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id)
  if (!banner) throw new ApiError(404, 'Banner not found')
  res.json({ success: true, message: 'Banner deleted' })
})
