import jwt from 'jsonwebtoken'

const SECRET  = process.env.JWT_SECRET
// Default 30 days — overridable via JWT_EXPIRES_IN env var
const EXPIRES = process.env.JWT_EXPIRES_IN || '30d'

if (!SECRET) {
  throw new Error('JWT_SECRET is not set. Configure it in backend/.env')
}

export const signToken = (id) => jwt.sign({ id }, SECRET, { expiresIn: EXPIRES })

export const verifyToken = (token) => jwt.verify(token, SECRET)
