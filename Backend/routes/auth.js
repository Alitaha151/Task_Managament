import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { getCurrentUser, login, logout, register } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' },
})

router.post('/register', authRateLimit, register)
router.post('/login', authRateLimit, login)
router.post('/logout', logout)
router.get('/me', requireAuth, getCurrentUser)

export default router
