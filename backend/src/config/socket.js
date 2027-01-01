import { Server } from 'socket.io'
import logger from './logger.js'
import { verifyToken } from '../utils/jwt.js'
import User from '../models/User.model.js'

let io

// Track online users: userId(string) → Set of socketIds
const onlineUsers    = new Map()
const adminOnlineIds = new Set()   // admin userIds currently online

const isOnline = (uid) => {
  const s = onlineUsers.get(String(uid))
  return !!(s && s.size > 0)
}

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 12e6,  // 12 MB for voice/image base64 over socket
  })

  // Auth middleware
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const decoded = verifyToken(token)
      socket.userId = String(decoded.id)
      const u = await User.findById(decoded.id).select('role username').lean()
      socket.userRole     = u?.role || 'user'
      socket.userUsername = u?.username || ''
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const uid     = socket.userId
    const isAdmin = ['admin', 'main_account'].includes(socket.userRole)

    logger.info(`⚡ Socket connected: ${socket.id} [${uid}] role=${socket.userRole}`)

    // join personal room
    socket.join(`user:${uid}`)

    // admin joins admin:chat room
    if (isAdmin) socket.join('admin:chat')

    // track online
    if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set())
    onlineUsers.get(uid).add(socket.id)

    // register admin presence BEFORE computing status so it is never stale
    if (isAdmin) adminOnlineIds.add(uid)

    // tell admin: this user came online
    io.to('admin:chat').emit('chat:userOnline', { userId: uid })

    // tell the connecting socket current online list
    socket.emit('chat:onlineList', { onlineIds: [...onlineUsers.keys()] })

    // every socket of this user should learn the current admin status
    io.to(`user:${uid}`).emit('chat:adminStatus', { online: adminOnlineIds.size > 0 })

    // tell ALL users: admin is now online
    if (isAdmin) {
      io.emit('chat:adminStatus', { online: true })
    }

    // ── ping: is a specific userId online? ──
    socket.on('chat:isOnline', ({ userId }) => {
      socket.emit('chat:onlineStatus', {
        userId,
        online: isOnline(userId),
      })
    })

    // ── typing indicator ──
    socket.on('chat:typing', ({ typing }) => {
      if (isAdmin) {
        // admin typing → emit to the room of whoever admin is chatting with
        // admin sends { userId: targetUserId, typing }
      } else {
        // user typing → notify admin room
        io.to('admin:chat').emit('chat:userTyping', { userId: uid, typing })
      }
    })

    // admin typing to a specific user
    socket.on('chat:adminTyping', ({ userId, typing }) => {
      if (!isAdmin) return
      io.to(`user:${userId}`).emit('chat:adminTyping', { typing })
    })

    // ── recording indicator ──
    socket.on('chat:recording', ({ recording }) => {
      if (isAdmin) return
      io.to('admin:chat').emit('chat:userRecording', { userId: uid, recording })
    })
    socket.on('chat:adminRecording', ({ userId, recording }) => {
      if (!isAdmin) return
      io.to(`user:${userId}`).emit('chat:adminRecording', { recording })
    })

    // ── balance request ──
    socket.on('balance:request', async () => {
      try {
        const user = await User.findById(uid).select('balance points').lean()
        socket.emit('balance:update', { balance: user?.balance ?? 0, points: user?.points ?? 0 })
      } catch {
        socket.emit('error:message', { message: 'Could not fetch balance' })
      }
    })

    // ── disconnect ──
    socket.on('disconnect', (reason) => {
      logger.info(`⚡ Socket disconnected: ${socket.id} [${reason}]`)
      if (onlineUsers.has(uid)) {
        onlineUsers.get(uid).delete(socket.id)
        if (onlineUsers.get(uid).size === 0) {
          onlineUsers.delete(uid)
          if (isAdmin) adminOnlineIds.delete(uid)
          io.to('admin:chat').emit('chat:userOffline', { userId: uid })
          // tell all users: admin offline (if applicable)
          if (isAdmin) {
            const anyAdminLeft = adminOnlineIds.size > 0
            io.emit('chat:adminStatus', { online: anyAdminLeft })
          }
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

export const isUserOnline  = (userId) => isOnline(userId)
export const isAdminOnline  = () => adminOnlineIds.size > 0

export const emitToUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data)
}
