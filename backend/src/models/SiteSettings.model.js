import mongoose from 'mongoose'

// Singleton document — always use SiteSettings.getSingleton()
const siteSettingsSchema = new mongoose.Schema({
  // Sign-up bonus
  signupBonusEnabled:    { type: Boolean, default: false },
  signupBonusShowMin:    { type: Number,  default: 20,   min: 0 }, // shown range min
  signupBonusShowMax:    { type: Number,  default: 999,  min: 0 }, // shown range max
  signupBonusAmount:     { type: Number,  default: 20,   min: 0 }, // actual credit

  // First deposit bonus
  firstDepositBonusEnabled: { type: Boolean, default: false },
  firstDepositBonusShowMin: { type: Number,  default: 100, min: 0 },
  firstDepositBonusShowMax: { type: Number,  default: 999, min: 0 },
  firstDepositBonusAmount:  { type: Number,  default: 100, min: 0 },

  // Invite / referral bonus
  inviteBonusEnabled: { type: Boolean, default: false },
  inviteBonusShowMin: { type: Number,  default: 300, min: 0 },
  inviteBonusShowMax: { type: Number,  default: 999, min: 0 },
  inviteBonusAmount:  { type: Number,  default: 600, min: 0 },
}, { timestamps: true })

// Always return/create the single settings document
siteSettingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne()
  if (!doc) doc = await this.create({})
  return doc
}

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema)
export default SiteSettings
