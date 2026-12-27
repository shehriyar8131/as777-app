import User from '../models/User.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { signToken } from '../utils/jwt.js'

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: (Number(process.env.JWT_COOKIE_EXPIRES) || 7) * 24 * 60 * 60 * 1000,
})

const sendTokenResponse = (res, user, statusCode = 200) => {
  const token = signToken(user._id.toString())
  res.cookie('token', token, cookieOptions())
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      username: user.username,
      phone: user.phone,
      balance: user.balance,
      points: user.points,
      vipLevel: user.vipLevel,
      role: user.role,
      referralCode: user.referralCode,
    },
  })
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { username, password, phone, referralCode } = req.body || {}

  if (!username || !password) {
    throw new ApiError(400, 'Username and password are required')
  }

  // Resolve referrer (if a referral code was supplied)
  let referredBy
  if (referralCode) {
    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() })
    if (!referrer) throw new ApiError(400, 'Invalid referral code')
    referredBy = referrer._id
  }

  const user = await User.create({
    username,
    password,
    phone: phone || undefined,
    referredBy,
  })

  if (referredBy) {
    await User.updateOne({ _id: referredBy }, { $inc: { referralCount: 1 } })
  }

  sendTokenResponse(res, user, 201)
})

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    throw new ApiError(400, 'Username and password are required')
  }

  const user = await User.findOne({ username }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid username or password')
  }
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated')

  user.lastLogin = new Date()
  await user.save({ validateBeforeSave: false })

  sendTokenResponse(res, user)
})

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token')
  res.json({ success: true, message: 'Logged out' })
})

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user })
})
