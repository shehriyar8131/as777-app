import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import mongoSanitize from 'express-mongo-sanitize'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'

import authRoutes     from './routes/auth.routes.js'
import userRoutes     from './routes/user.routes.js'
import depositRoutes  from './routes/deposit.routes.js'
import withdrawRoutes from './routes/withdraw.routes.js'
import adminRoutes    from './routes/admin.routes.js'
import bannerRoutes   from './routes/banner.routes.js'
import bonusRoutes    from './routes/bonus.routes.js'
import { errorHandler, notFound } from './middleware/error.middleware.js'
import logger from './config/logger.js'

const app = express()

// Security headers
app.use(helmet())

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// Global rate limit — generous for SPA polling
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, try again later.' },
})
app.use('/api/', globalLimiter)

// Auth limiter — stricter but still usable in dev
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many login attempts, try again after 15 minutes.' },
})
app.use('/api/auth/login',    authLimiter)
app.use('/api/auth/register', authLimiter)

// Body parsing
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(cookieParser())

// NoSQL injection sanitize
app.use(mongoSanitize())

// Compression (gzip)
app.use(compression())

// HTTP logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }))
}

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'AS777 API running', env: process.env.NODE_ENV })
})

// Routes
app.use('/api/auth',     authRoutes)
app.use('/api/users',    userRoutes)
app.use('/api/deposit',  depositRoutes)
app.use('/api/withdraw', withdrawRoutes)
app.use('/api/admin',    adminRoutes)
app.use('/api/banners',  bannerRoutes)
app.use('/api/bonuses',  bonusRoutes)

// 404 & error handler
app.use(notFound)
app.use(errorHandler)

export default app
