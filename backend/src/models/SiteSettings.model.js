import mongoose from 'mongoose'

// Singleton document — always use SiteSettings.getSingleton()
const siteSettingsSchema = new mongoose.Schema({
  // Sign-up bonus
  signupBonusEnabled: { type: Boolean, default: false },
  signupBonusMin:     { type: Number,  default: 20,   min: 0 },
  signupBonusMax:     { type: Number,  default: 999,  min: 0 },

  // First deposit bonus
  firstDepositBonusEnabled: { type: Boolean, default: false },
  firstDepositBonusMin:     { type: Number,  default: 100, min: 0 },
  firstDepositBonusMax:     { type: Number,  default: 999, min: 0 },
}, { timestamps: true })

// Always return/create the single settings document
siteSettingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne()
  if (!doc) doc = await this.create({})
  return doc
}

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema)
export default SiteSettings
