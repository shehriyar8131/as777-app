import Feedback from '../models/Feedback.model.js'
import ApiError from '../utils/apiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { pushNotification, notifyAdmins } from '../services/notification.service.js'

// POST /api/feedback  (any logged-in user)
export const submitFeedback = asyncHandler(async (req, res) => {
  const { message } = req.body || {}
  if (!message || !message.trim()) throw new ApiError(400, 'Feedback message is required')

  const fb = await Feedback.create({
    user: req.user._id,
    message: message.trim(),
  })

  // notify online admins — new feedback arrived
  notifyAdmins({
    type:    'feedback_new',
    message: `📝 New feedback from ${req.user.username}`,
    fbId:    String(fb._id),
  })

  res.status(201).json({
    success: true,
    message: 'Feedback submitted — our team will review it',
    feedback: { _id: fb._id, createdAt: fb.createdAt },
  })
})

// GET /api/admin/feedback?page=1&limit=20&handled=false   (admin only)
export const listFeedback = asyncHandler(async (req, res) => {
  const page   = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20)

  const filter = {}
  if (req.query.handled === 'true')  filter.handled = true
  if (req.query.handled === 'false') filter.handled = false

  const [items, total, unhandled] = await Promise.all([
    Feedback.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'username phone role')
      .lean(),
    Feedback.countDocuments(filter),
    Feedback.countDocuments({ handled: false }),
  ])

  res.json({
    success: true,
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
    unhandled,
  })
})

// PATCH /api/admin/feedback/:id/handled  { handled: true|false }
export const setFeedbackHandled = asyncHandler(async (req, res) => {
  const { handled } = req.body || {}
  if (typeof handled !== 'boolean') throw new ApiError(400, 'handled must be true or false')
  const fb = await Feedback.findByIdAndUpdate(
    req.params.id,
    { handled },
    { new: true }
  ).populate('user', '_id').lean()
  if (!fb) throw new ApiError(404, 'Feedback not found')

  // notify user that their feedback was reviewed (persisted in-app notification)
  if (handled && fb.user?._id) {
    await pushNotification({
      userId:  fb.user._id,
      type:    'feedback',
      title:   'Feedback reviewed',
      message: '✅ Your feedback has been reviewed by the team. Thank you!',
      meta:    String(fb._id),
    })
  }

  res.json({ success: true, feedback: fb })
})

// DELETE /api/admin/feedback/:id
export const deleteFeedback = asyncHandler(async (req, res) => {
  const fb = await Feedback.findByIdAndDelete(req.params.id).lean()
  if (!fb) throw new ApiError(404, 'Feedback not found')
  res.json({ success: true, message: 'Feedback deleted' })
})
