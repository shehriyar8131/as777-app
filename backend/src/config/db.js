import mongoose from 'mongoose'
import logger from './logger.js'

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Connection pool — increase for high traffic
      maxPoolSize:              50,
      minPoolSize:               5,
      // Timeouts
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS:         10000,
      socketTimeoutMS:          45000,
      // Heartbeat
      heartbeatFrequencyMS:    10000,
    })

    logger.info(`✅ MongoDB connected: ${conn.connection.host}`)

    // Reconnect on disconnect
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected — attempting reconnect…')
    })
    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected ✓')
    })
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err.message)
    })

  } catch (err) {
    logger.error(`❌ MongoDB error: ${err.message}`)
    throw err
  }
}
