import mongoose from 'mongoose'

/*
  Admin-defined deposit tiers.
  Jab referred user X deposit kare to referrer ko Y bonus milta hai.
  Example:
    { minDeposit: 500,  maxDeposit: 1999,  bonusAmount: 200,  showMin: 150, showMax: 300 }
    { minDeposit: 2000, maxDeposit: 9999,  bonusAmount: 600,  showMin: 400, showMax: 800 }
    { minDeposit: 10000, maxDeposit: null, bonusAmount: 1500, showMin: 1000, showMax: 2000 }
  maxDeposit: null = no upper limit
*/
const tierSchema = new mongoose.Schema({
  minDeposit:  { type: Number, required: true, min: 0 },
  maxDeposit:  { type: Number, default: null },
  bonusAmount: { type: Number, required: true, min: 1 },
  showMin:     { type: Number, default: 0, min: 0 },
  showMax:     { type: Number, default: 0, min: 0 },
}, { _id: true })

const referralBonusSettingsSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: false },
  tiers:   { type: [tierSchema], default: [] },
}, { timestamps: true })

referralBonusSettingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne()
  if (!doc) doc = await this.create({})
  return doc
}

const ReferralBonusSettings = mongoose.model('ReferralBonusSettings', referralBonusSettingsSchema)
export default ReferralBonusSettings
