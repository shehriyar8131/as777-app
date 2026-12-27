/**
 * Creates / updates the as777 admin user.
 * Run once: node scripts/seed-admin.js
 */
import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../src/models/User.model.js'

await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 30000 })

const existing = await User.findOne({ username: 'as777' })

if (existing) {
  // Reset password and ensure role is admin
  existing.password = 'asdf1234'
  existing.role = 'admin'
  existing.isActive = true
  await existing.save()
  console.log('✅ Admin user updated — username: as777')
} else {
  await User.create({
    username: 'as777',
    password: 'asdf1234',
    role: 'admin',
    isActive: true,
  })
  console.log('✅ Admin user created — username: as777')
}

await mongoose.disconnect()
