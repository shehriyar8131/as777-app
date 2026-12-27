// Temporary end-to-end smoke test against a running dev server
import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../src/models/User.model.js'

const BASE = `http://localhost:${process.env.PORT || 5000}`
const suffix = Math.random().toString(36).slice(2, 7)

const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  return { status: res.status, json: await res.json().catch(() => ({})) }
}

const assert = (cond, label) => {
  if (!cond) throw new Error('FAILED: ' + label)
  console.log('ok  -', label)
}

const username = `smoke_${suffix}`
const adminName = `smoke_admin_${suffix}`

// cleanup leftovers from earlier runs so unique indexes don't clash
await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 30000 })
await User.deleteMany({ username: { $regex: /^smoke_/ } })

const health = await call('GET', '/health')
assert(health.status === 200 && health.json.success, 'health check')

const reg = await call('POST', '/api/auth/register', { username, password: 'secret123', phone: '9' + String(Date.now()).slice(-9) })
if (reg.status !== 201) console.log('REGISTER RESPONSE:', reg.status, JSON.stringify(reg.json))
assert(reg.status === 201 && reg.json.token, 'register returns token')
const token = reg.json.token

const login = await call('POST', '/api/auth/login', { username, password: 'secret123' })
assert(login.status === 200 && login.json.token, 'login')

const me = await call('GET', '/api/auth/me', null, token)
assert(me.status === 200 && me.json.user.username === username, 'auth/me protected route')

const noTok = await call('GET', '/api/auth/me')
assert(noTok.status === 401, 'me without token -> 401')

const wp = await call('PATCH', '/api/users/withdraw-password', { password: 'secret123', withdrawPassword: '445566' }, token)
assert(wp.status === 200, 'set withdraw password')

const dep = await call('POST', '/api/deposit', { amount: 500, method: 'upi', reference: 'UTR123456789' }, token)
assert(dep.status === 201 && dep.json.transaction.status === 'pending', 'deposit request pending')

const badDep = await call('POST', '/api/deposit', { amount: 50 }, token)
assert(badDep.status === 400, 'deposit below minimum rejected')

// Promote a fresh user to admin directly in DB (role promotion endpoint intentionally does not exist)
await call('POST', '/api/auth/register', { username: adminName, password: 'adminpass123' })
const adminUser = await User.findOne({ username: adminName })
adminUser.role = 'admin'
await adminUser.save()
const adminLogin = await call('POST', '/api/auth/login', { username: adminName, password: 'adminpass123' })
assert(adminLogin.status === 200, 'admin login')
const adminToken = adminLogin.json.token

const forbidden = await call('GET', '/api/admin/pending', null, token)
assert(forbidden.status === 403, 'admin route blocked for normal user')

const pend = await call('GET', '/api/admin/pending?type=deposit', null, adminToken)
assert(pend.status === 200 && pend.json.items.some((t) => t._id === dep.json.transaction._id), 'admin sees pending deposit')

const ap = await call('PATCH', `/api/admin/deposit/${dep.json.transaction._id}/approve`, {}, adminToken)
assert(ap.status === 200 && ap.json.transaction.status === 'approved', 'approve deposit')

const apAgain = await call('PATCH', `/api/admin/deposit/${dep.json.transaction._id}/approve`, {}, adminToken)
assert(apAgain.status === 404, 'double-approve blocked (atomic claim)')

const bal = await call('GET', '/api/users/balance', null, token)
assert(bal.status === 200 && bal.json.balance === 500, 'balance credited after approval')

const wAmt = await call('POST', '/api/admin/users/' + reg.json.user.id + '/adjust', { amount: 700 }, adminToken)
if (wAmt.status !== 201) console.log('ADJUST RESPONSE:', wAmt.status, JSON.stringify(wAmt.json))
assert(wAmt.status === 200, 'admin adjust credit')

const wd = await call('POST', '/api/withdraw', { amount: 1000, withdrawPassword: '445566' }, token)
if (wd.status !== 201) console.log('WITHDRAW RESPONSE:', wd.status, JSON.stringify(wd.json))
assert(wd.status === 201 && wd.json.transaction.status === 'pending', 'withdraw request after debit')

const wdBal = await call('GET', '/api/users/balance', null, token)
assert(wdBal.json.balance === 200, 'balance debited on withdraw request')

const wdWrongPin = await call('POST', '/api/withdraw', { amount: 100, withdrawPassword: '0000' }, token)
assert(wdWrongPin.status === 400 || wdWrongPin.status === 401, 'wrong withdraw pin rejected')

const wdInsufficient = await call('POST', '/api/withdraw', { amount: 5000, withdrawPassword: '445566' }, token)
assert(wdInsufficient.status === 400, 'insufficient balance withdraw rejected')

const wdReject = await call('PATCH', `/api/admin/withdraw/${wd.json.transaction._id}/reject`, { note: 'test refund' }, adminToken)
assert(wdReject.status === 200, 'admin rejects withdrawal')

const refundBal = await call('GET', '/api/users/balance', null, token)
if (refundBal.json.balance !== 1200) console.log('REFUND BALANCE:', JSON.stringify(refundBal.json))
assert(refundBal.json.balance === 1200, 'rejected withdrawal refunded')

const tx = await call('GET', '/api/users/transactions?limit=5', null, token)
assert(tx.status === 200 && tx.json.items.length >= 3, 'transaction history')

const notFound = await call('GET', '/api/nope')
assert(notFound.status === 404 && !notFound.json.success, 'unknown route -> 404 json')

// cleanup test data (any leftovers from earlier runs included)
import Transaction from '../src/models/Transaction.model.js'
const leftoverIds = (await User.find({ username: { $regex: /^smoke_/ } }).select('_id')).map((u) => u._id)
await Transaction.deleteMany({ user: { $in: leftoverIds } })
await User.deleteMany({ username: { $regex: /^smoke_/ } })
await mongoose.disconnect()
console.log('\nALL SMOKE TESTS PASSED')
