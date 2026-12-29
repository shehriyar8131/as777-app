import { v2 as cloudinary } from 'cloudinary'
import multer from 'multer'

const hasCloudinary = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY    &&
  process.env.CLOUDINARY_API_SECRET
)

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
}

// Build the multer instance lazily so it doesn't throw at startup
// when Cloudinary env vars are missing.
let _uploadBanner = null

export const getUploadBanner = async () => {
  if (_uploadBanner) return _uploadBanner

  if (hasCloudinary) {
    const { CloudinaryStorage } = await import('multer-storage-cloudinary')
    const storage = new CloudinaryStorage({
      cloudinary,
      params: {
        folder:          'as777/banners',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        // Keep original aspect ratio, only limit max width to 1400px
        transformation:  [{ width: 1400, crop: 'limit', quality: 'auto:good' }],
      },
    })
    _uploadBanner = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } })
  } else {
    // Fallback: store in memory, we'll use buffer as data-URI
    _uploadBanner = multer({
      storage: multer.memoryStorage(),
      limits:  { fileSize: 5 * 1024 * 1024 },
    })
  }
  return _uploadBanner
}

// Middleware factory — works as Express middleware directly
export const uploadBannerMiddleware = async (req, res, next) => {
  const up = await getUploadBanner()
  up.single('image')(req, res, next)
}

export { hasCloudinary }
export default cloudinary
