import User from '../models/User.model.js'
import ApiError from '../utils/apiError.js'
import { verifyToken } from '../utils/jwt.js'

// Requires a valid Bearer token or auth cookie
export const protect = async (req, res, next) => {
  try {
    let token
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1]
    } else if (req.cookies?.token) {
      token = req.cookies.token
    }

    if (!token) throw new ApiError(401, 'Authentication required')

    const decoded = verifyToken(token)
    const user = await User.findById(decoded.id)

    if (!user || !user.isActive) throw new ApiError(401, 'Account not found or deactivated')

    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

export const adminOnly = (req, res, next) => {
  // All non-user account types can access the admin panel
  const allowed = ['admin', 'main_account', 'company', 'agent']
  if (!allowed.includes(req.user?.role)) {
    return next(new ApiError(403, 'Admin access only'))
  }
  next()
}
