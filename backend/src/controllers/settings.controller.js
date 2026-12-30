import SiteSettings from '../models/SiteSettings.model.js'
import asyncHandler from '../utils/asyncHandler.js'

// GET /api/admin/settings
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton()
  res.json({ success: true, settings })
})

// PATCH /api/admin/settings
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton()

  const fields = [
    'signupBonusEnabled',  'signupBonusShowMin',  'signupBonusShowMax',  'signupBonusAmount',
    'firstDepositBonusEnabled', 'firstDepositBonusShowMin', 'firstDepositBonusShowMax', 'firstDepositBonusAmount',
    'inviteBonusEnabled', 'inviteBonusShowMin', 'inviteBonusShowMax', 'inviteBonusAmount',
  ]

  fields.forEach(f => {
    if (req.body[f] !== undefined) {
      if (typeof settings[f] === 'boolean') {
        settings[f] = Boolean(req.body[f])
      } else {
        settings[f] = Number(req.body[f])
      }
    }
  })

  await settings.save()
  res.json({ success: true, settings })
})
