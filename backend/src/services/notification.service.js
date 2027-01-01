import Notification from '../models/Notification.model.js'
import { emitToUser, getIO } from '../config/socket.js'
import logger from '../config/logger.js'

/**
 * Persist a user-facing notification AND push it over the socket in one shot.
 * Non-fatal: notification failures must never break the main flow.
 *
 * @param {Object} p
 * @param {String|ObjectId} p.userId
 * @param {'chat'|'withdraw'|'feedback'} p.type
 * @param {String} p.title
 * @param {String} p.message
 * @param {String} [p.meta]
 */
export async function pushNotification({ userId, type, title = '', message, meta }) {
  try {
    const doc = await Notification.create({
      user: userId,
      type,
      title,
      message,
      meta,
    })
    emitToUser(String(userId), 'notification', {
      _id:      String(doc._id),
      type:     doc.type,
      title:    doc.title,
      message:  doc.message,
      meta:     doc.meta,
      read:     doc.read,
      createdAt: doc.createdAt,
    })
  } catch (err) {
    logger.warn?.(`pushNotification failed: ${err.message}`)
  }
}

/** Mark every unread chat notification of a user as read (called when they open the chat). */
export async function markChatNotificationsRead(userId) {
  try {
    await Notification.updateMany(
      { user: userId, type: 'chat', read: false },
      { $set: { read: true } }
    )
  } catch {}
}

/** Notify online admins in real time (new withdrawal request / new feedback / new chat). */
export function notifyAdmins(payload) {
  try {
    getIO().to('admin:chat').emit('admin:notification', payload)
  } catch {}
}
