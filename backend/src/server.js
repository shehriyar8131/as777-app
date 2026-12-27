import 'dotenv/config'
import http from 'http'
import app from './app.js'
import { connectDB } from './config/db.js'
import { initSocket } from './config/socket.js'
import logger from './config/logger.js'

const PORT = process.env.PORT || 5000

const server = http.createServer(app)

initSocket(server)

connectDB().then(() => {
  server.listen(PORT, () => {
    logger.info(`🚀 AS777 Server running on port ${PORT} [${process.env.NODE_ENV}]`)
  })
}).catch(err => {
  logger.error('DB connection failed:', err)
  process.exit(1)
})

process.on('SIGTERM', () => {
  logger.info('SIGTERM received — shutting down gracefully')
  server.close(() => process.exit(0))
})

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err)
  server.close(() => process.exit(1))
})
