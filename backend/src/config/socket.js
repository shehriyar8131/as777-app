import { Server } from 'socket.io'
import logger from './logger.js'
import { verifyToken } from '../utils/jwt.js'
import User from '../models/User.model.js'

let io

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  })

  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const decoded = verifyToken(token)
      socket.userId = decoded.id
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    logger.info(`⚡ Socket connected: ${socket.id} [user: ${socket.userId}]`)

    // Join personal room
    socket.join(`user:${socket.userId}`)

    // Balance update event — always read fresh from the DB
    socket.on('balance:request', async () => {
      try {
        const user = await User.findById(socket.userId).select('balance points').lean()
        socket.emit('balance:update', { balance: user?.balance ?? 0, points: user?.points ?? 0 })
      } catch {
        socket.emit('error:message', { message: 'Could not fetch balance' })
      }
    })

    socket.on('disconnect', (reason) => {
      logger.info(`⚡ Socket disconnected: ${socket.id} [${reason}]`)
    })
  })

  logger.info('✅ Socket.IO initialized')
  return io
}

export const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized')
  return io
}

// Emit to a specific user
export const emitToUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data)
}
