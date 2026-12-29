import 'dotenv/config'
import http from 'http'
import app from './app.js'
import { connectDB } from './config/db.js'
import { initSocket } from './config/socket.js'
import logger from './config/logger.js'

const PORT = process.env.PORT || 5000

const server = http.createServer(app)

/* ── Keep-alive for high concurrency ── */
server.keepAliveTimeout    = 65000   // > load balancer idle timeout (usually 60s)
server.headersTimeout      = 66000   // must be > keepAliveTimeout
server.maxConnections      = 10000   // max simultaneous connections
server.timeout             = 30000   // request timeout

initSocket(server)

/* ── Boot sequence ── */
connectDB()
  .then(() => {
    server.listen(PORT, () => {
      logger.info(`🚀 AS777 Server on port ${PORT} [${process.env.NODE_ENV}]`)
    })
  })
  .catch(err => {
    logger.error('DB connection failed — exiting:', err.message)
    process.exit(1)
  })

/* ── Graceful shutdown (SIGTERM from Render/Docker) ── */
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down gracefully`)
  server.close(() => {
    logger.info('HTTP server closed')
    process.exit(0)
  })
  // Force exit after 10s if connections won't close
  setTimeout(() => {
    logger.error('Forced exit after timeout')
    process.exit(1)
  }, 10000)
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT',  () => shutdown('SIGINT'))

/* ── Catch unhandled errors — log but DON'T crash ── */
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason)
  // Do NOT exit — let the request fail gracefully via error handler
})

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err.message)
  // For uncaught sync errors, restart is safer
  shutdown('uncaughtException')
})
