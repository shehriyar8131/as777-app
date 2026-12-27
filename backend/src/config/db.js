import mongoose from 'mongoose'
import logger from './logger.js'

export const connectDB = async () => {
  try {    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    })
    logger.info(`✅ MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    logger.error(`❌ MongoDB error: ${err.message}`)
    throw err
  }
}
