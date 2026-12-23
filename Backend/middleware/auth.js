import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const authCookieName = 'stride_session'

export function createSessionToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

export function setSessionCookie(response, token) {
  response.cookie(authCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  })
}

export async function requireAuth(request, response, next) {
  const token = request.cookies[authCookieName]
  if (!token) return response.status(401).json({ message: 'Please sign in to continue.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub).select('_id name email role')
    if (!user) return response.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' })
    request.user = user
    return next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return response.status(401).json({ message: 'Your session has expired. Please sign in again.' })
    }
    return next(error)
  }
}

export function requireManager(request, response, next) {
  if (request.user.role !== 'Manager') {
    return response.status(403).json({ message: 'Manager access is required for this action.' })
  }
  return next()
}
