import User from '../models/User.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { signToken } from '../utils/jwt.js'
import SiteSettings from '../models/SiteSettings.model.js'
import Transaction from '../models/Transaction.model.js'
import { triggerInviteBonus } from './referralBonus.controller.js'

// Random amount between min and max (inclusive)
const randBonus = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  // 30 days default — override with JWT_COOKIE_EXPIRES env var (in days)
  maxAge: (Number(process.env.JWT_COOKIE_EXPIRES) || 30) * 24 * 60 * 60 * 1000,
})

const sendTokenResponse = (res, user, statusCode = 200) => {
  const token = signToken(user._id.toString())
  res.cookie('token', token, cookieOptions())
  res.status(statusCode).json({
    success: true,
    token,
    signupBonusPending: statusCode === 201,
    user: {
      id: user._id,
      username: user.username,
      phone: user.phone,
      balance: user.balance,
      points: user.points,
      vipLevel: user.vipLevel,
      role: user.role,
      referralCode: user.referralCode,
      // hasWithdrawPassword is set by auth middleware on req.user; on login we also need it
      hasWithdrawPassword: user.hasWithdrawPassword ?? false,
    },
  })
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { username, password, phone, referralCode } = req.body || {}

  // Require either username or phone — not both mandatory, but at least one
  if (!password) throw new ApiError(400, 'Password is required')
  if (!username && !phone) throw new ApiError(400, 'Username or phone number is required')

  // If only phone provided, derive a username from it
  const finalUsername = username?.trim() || `user${phone.trim().slice(-6)}`
  const finalPhone    = phone?.trim() || undefined

  // Resolve referrer — invalid code is silently ignored (don't block registration)
  let referredBy
  if (referralCode) {
    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase().trim() })
    if (referrer) referredBy = referrer._id
    // invalid code → just skip, don't throw
  }

  const user = await User.create({
    username:   finalUsername,
    password,
    phone:      finalPhone,
    referredBy,
  })

  if (referredBy) {
    await User.updateOne({ _id: referredBy }, { $inc: { referralCount: 1 } })
    // Invite bonus — referrer ko turant unclaimed mein bonus mile
    await triggerInviteBonus(referredBy, user._id)
  }

  // Note: signup bonus is NOT auto-credited here.
  // User must manually claim from Mission tab (Promo → Mission).

  sendTokenResponse(res, user, 201)
})

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    throw new ApiError(400, 'Username/phone and password are required')
  }

  // Allow login with username OR phone number
  const user = await User.findOne({
    $or: [
      { username: username.trim() },
      { phone:    username.trim() },
    ],
  }).select('+password +withdrawPassword')

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid username/phone or password')
  }
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated')

  // Set the flag before passing to sendTokenResponse
  user.hasWithdrawPassword = !!user.withdrawPassword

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
