import User from '../models/User.js'
import { authCookieName, createSessionToken, setSessionCookie } from '../middleware/auth.js'

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role }
}

export async function register(request, response, next) {
  try {
    const { name, email, password } = request.body
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      return response.status(400).json({ message: 'Name must be between 2 and 80 characters.' })
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
      return response.status(400).json({ message: 'Enter a valid email address.' })
    }
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return response.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 UTF-8 bytes.' })
    }

    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password })
    setSessionCookie(response, createSessionToken(user._id.toString()))
    return response.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ message: 'An account with this email already exists.' })
    return next(error)
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body
    if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
      return response.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return response.status(401).json({ message: 'Email or password is incorrect.' })
    }

    setSessionCookie(response, createSessionToken(user._id.toString()))
    return response.json({ user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
}

export function logout(request, response) {
  response.clearCookie(authCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  })
  return response.status(204).end()
}

export function getCurrentUser(request, response) {
  return response.json({ user: publicUser(request.user) })
}
