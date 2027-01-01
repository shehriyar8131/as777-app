import ApiError from '../utils/apiError.js'
import logger from '../config/logger.js'

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // If response already started, delegate to Express default
  if (res.headersSent) return next(err)

  let statusCode = err.statusCode || 500
  let message    = err.message    || 'Something went wrong'

  // Duplicate key (username / phone already taken)
  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    message = `${field} already exists`
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors).map(e => e.message).join(', ')
  }

  // Bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format'
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired, please login again'
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400
    message = 'File too large — maximum 5 MB'
  }

  // JSON body too large (chat base64 uploads) — translate bare 413 into JSON
  if (err.type === 'entity.too.large' || err.statusCode === 413) {
    statusCode = 413
    message = 'File too large — please send a smaller image or a shorter voice note (max ~3 MB)'
  }

  // MongoDB connection errors — don't crash, return 503
  if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError') {
    statusCode = 503
    message = 'Database temporarily unavailable, please try again'
  }

  if (statusCode >= 500) {
    logger.error(`[${req.method} ${req.originalUrl}] ${err.stack || message}`)
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && err.stack ? { stack: err.stack } : {}),
  })
}
