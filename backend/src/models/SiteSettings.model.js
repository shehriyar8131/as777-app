import mongoose from 'mongoose'

// Singleton document — always use SiteSettings.getSingleton()
const siteSettingsSchema = new mongoose.Schema({
  // Sign-up bonus
  signupBonusEnabled:  { type: Boolean, default: false },
  signupBonusDisplay:  { type: Number,  default: 999,  min: 0 }, // shown to user (Rs X.00–999.00)
  signupBonusAmount:   { type: Number,  default: 20,   min: 0 }, // actual amount credited

  // First deposit bonus
  firstDepositBonusEnabled: { type: Boolean, default: false },
  firstDepositBonusDisplay: { type: Number,  default: 999,  min: 0 },
  firstDepositBonusAmount:  { type: Number,  default: 100,  min: 0 },
}, { timestamps: true })

// Always return/create the single settings document
siteSettingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne()
  if (!doc) doc = await this.create({})
  return doc
}

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema)
export default SiteSettings
