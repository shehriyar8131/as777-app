import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET
const EXPIRES = process.env.JWT_EXPIRES_IN || '7d'

if (!SECRET) {
  throw new Error('JWT_SECRET is not set. Configure it in backend/.env')
}

export const signToken = (id) => jwt.sign({ id }, SECRET, { expiresIn: EXPIRES })

export const verifyToken = (token) => jwt.verify(token, SECRET)
