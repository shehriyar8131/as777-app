import { Server } from 'socket.io'
import logger from './logger.js'
import { verifyToken } from '../utils/jwt.js'
import User from '../models/User.model.js'

let io

// Track online users: userId → Set of socketIds
const onlineUsers = new Map()

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 10e6,  // 10 MB for voice/image base64
  })

  // Auth middleware for socket
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const decoded = verifyToken(token)
      socket.userId = decoded.id
      // load role for admin room logic
      const u = await User.findById(decoded.id).select('role username').lean()
      socket.userRole     = u?.role || 'user'
      socket.userUsername = u?.username || ''
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const uid = socket.userId

    logger.info(`⚡ Socket connected: ${socket.id} [user: ${uid}]`)

    // join personal room
    socket.join(`user:${uid}`)

    // if admin, join admin chat room
    if (['admin','main_account'].includes(socket.userRole)) {
      socket.join('admin:chat')
    }

    // track online
    if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set())
    onlineUsers.get(uid).add(socket.id)

    // broadcast online status to admin room
    io.to('admin:chat').emit('chat:userOnline', { userId: uid })
    // tell user their own online state (useful for reconnects)
    socket.emit('chat:onlineList', { onlineIds: [...onlineUsers.keys()] })

    // balance request
    socket.on('balance:request', async () => {
      try {
        const user = await User.findById(uid).select('balance points').lean()
        socket.emit('balance:update', { balance: user?.balance ?? 0, points: user?.points ?? 0 })
      } catch {
        socket.emit('error:message', { message: 'Could not fetch balance' })
      }
    })

    // ping to check if a specific userId is online
    socket.on('chat:isOnline', ({ userId }) => {
      socket.emit('chat:onlineStatus', {
        userId,
        online: onlineUsers.has(String(userId)) && onlineUsers.get(String(userId)).size > 0,
      })
    })

    socket.on('disconnect', (reason) => {
      logger.info(`⚡ Socket disconnected: ${socket.id} [${reason}]`)
      if (onlineUsers.has(uid)) {
        onlineUsers.get(uid).delete(socket.id)
        if (onlineUsers.get(uid).size === 0) {
          onlineUsers.delete(uid)
          io.to('admin:chat').emit('chat:userOffline', { userId: uid })
        }
      }
    })
  })

  logger.info('✅ Socket.IO initialized')
  return io
}

export const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized')
  return io
}

export const isUserOnline = (userId) => {
  const s = onlineUsers.get(String(userId))
  return !!(s && s.size > 0)
}

// Emit to a specific user
export const emitToUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data)
}
