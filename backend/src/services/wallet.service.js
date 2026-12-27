import User from '../models/User.model.js'
import ApiError from '../utils/apiError.js'
import { emitToUser } from '../config/socket.js'

// All balance mutations must go through this service so users always get
// a realtime socket update and updates are atomic ($inc, not read-modify-write).

export const getBalances = async (userId) => {
  const user = await User.findById(userId).select('balance points').lean()
  if (!user) throw new ApiError(404, 'User not found')
  return { balance: user.balance, points: user.points }
}

export const creditBalance = async (userId, amount) => {
  const user = await User.findOneAndUpdate(
    { _id: userId },
    { $inc: { balance: amount } },
    { new: true }
  ).select('balance')

  emitToUser(userId, 'balance:update', { balance: user.balance })
  return user.balance
}

export const debitBalance = async (userId, amount) => {
  // The balance >= amount condition makes this race-safe
  const user = await User.findOneAndUpdate(
    { _id: userId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true }
  ).select('balance')

  if (!user) throw new ApiError(400, 'Insufficient balance')
  emitToUser(userId, 'balance:update', { balance: user.balance })
  return user.balance
}
