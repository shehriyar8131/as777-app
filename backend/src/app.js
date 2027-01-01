import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import mongoSanitize from 'express-mongo-sanitize'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'

import authRoutes          from './routes/auth.routes.js'
import userRoutes          from './routes/user.routes.js'
import depositRoutes       from './routes/deposit.routes.js'
import withdrawRoutes      from './routes/withdraw.routes.js'
import adminRoutes         from './routes/admin.routes.js'
import bannerRoutes        from './routes/banner.routes.js'
import bonusRoutes         from './routes/bonus.routes.js'
import missionRoutes       from './routes/mission.routes.js'
import referralBonusRoutes from './routes/referralBonus.routes.js'
import feedbackRoutes       from './routes/feedback.routes.js'
import chatRoutes           from './routes/chat.routes.js'
import notificationRoutes  from './routes/notification.routes.js'
import { errorHandler, notFound } from './middleware/error.middleware.js'
import logger from './config/logger.js'

const app = express()

/* ── Trust proxy (Render/Vercel sit behind a load balancer) ── */
app.set('trust proxy', 1)

/* ── Security headers ── */
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}))

/* ── CORS ── */
const allowedOrigins = (process.env.CLIENT_URL || '*')
  .split(',')
  .map(o => o.trim())

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      cb(null, true)
    } else {
      cb(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.options('*', cors())   // pre-flight

/* ── Compression (gzip) ── */
app.use(compression({ level: 6, threshold: 1024 }))

/* ── Body parsing ── */
// Chat uploads travel as base64 JSON. Keep the limit BELOW the platform cap
// (Vercel serverless ≈ 4.5 MB answers with a bare 413) so oversized payloads
// fail inside Express with our readable JSON error instead.
app.use('/api/chat', express.json({ limit: '4.4mb' }))
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(cookieParser())

/* ── NoSQL injection sanitize ── */
app.use(mongoSanitize())

/* ── Rate limiting ──
 *   Per-IP limits using redis store in production would be ideal,
 *   but memory store works fine for single-instance deployments.
 *
 *   Calculations for crore-user load:
 *   – Global:  1000 req / 15 min per IP  → normal browsing never hits this
 *   – Auth:    20 login attempts / 15 min per IP  → prevents brute-force
 *   – Admin:   200 req / 15 min per IP
 */
const makeLimit = (max, windowMs = 15 * 60 * 1000, msg) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  message: { success: false, message: msg || 'Too many requests, please try again later.' },
  skip: () => process.env.NODE_ENV === 'development',   // skip in dev to avoid 429 during dev
})

app.use('/api/',              makeLimit(1000, 15 * 60 * 1000, 'Too many requests'))
app.use('/api/auth/login',    makeLimit(20,   15 * 60 * 1000, 'Too many login attempts, try again in 15 minutes'))
app.use('/api/auth/register', makeLimit(10,   60 * 60 * 1000, 'Too many registrations from this IP'))
app.use('/api/admin',         makeLimit(500,  15 * 60 * 1000, 'Too many admin requests'))

/* ── HTTP request logging ── */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(
    process.env.NODE_ENV === 'development' ? 'dev' : 'combined',
    { stream: process.env.NODE_ENV === 'development'
        ? undefined
        : { write: msg => logger.info(msg.trim()) } }
  ))
}

/* ── Health / readiness check ── */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AS777 API running',
    env:     process.env.NODE_ENV,
    uptime:  Math.floor(process.uptime()),
  })
})

// Public: site settings (bonus amounts shown on Mission tab — no auth needed)
app.get('/api/site-settings', async (req, res) => {
  try {
    const SiteSettings = (await import('./models/SiteSettings.model.js')).default
    const cfg = await SiteSettings.getSingleton()
    res.json({ success: true, settings: cfg })
  } catch { res.json({ success: true, settings: {} }) }
})

/* ── Routes ── */
app.use('/api/auth',              authRoutes)
app.use('/api/users',             userRoutes)
app.use('/api/deposit',           depositRoutes)
app.use('/api/withdraw',          withdrawRoutes)
app.use('/api/admin',             adminRoutes)
app.use('/api/banners',           bannerRoutes)
app.use('/api/bonuses',           bonusRoutes)
app.use('/api/missions',          missionRoutes)
app.use('/api/referral-bonuses',  referralBonusRoutes)
app.use('/api/feedback',          feedbackRoutes)
app.use('/api/chat',              chatRoutes)
app.use('/api/notifications',      notificationRoutes)

/* ── 404 & error handler ── */
app.use(notFound)
app.use(errorHandler)

export default app
