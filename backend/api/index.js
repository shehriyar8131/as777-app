// Vercel serverless entry point.
// Local/normal hosting still uses src/server.js — this file only runs on Vercel.
import app from '../src/app.js'
import { connectDB } from '../src/config/db.js'

// Reuse one mongoose connection across warm invocations of the same lambda.
const g = globalThis
if (!g.__as777Mongo) {
  g.__as777Mongo = connectDB().catch(err => {
    console.error('MongoDB connection failed:', err)
    throw err
  })
}

export default async function handler(req, res) {
  await g.__as777Mongo
  return app(req, res)
}
