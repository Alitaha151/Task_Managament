import { Router } from 'express'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { requireAuth, requireManager } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (request, response, next) => {
  try {
    const query = request.user.role === 'Manager' ? {} : { _id: request.user._id }
    const users = await User.find(query).select('_id name email role').sort({ name: 1 }).lean()
    return response.json({
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      })),
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/:userId/promote', requireAuth, requireManager, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.userId)) {
      return response.status(404).json({ message: 'User not found.' })
    }

    if (request.params.userId === request.user._id.toString()) {
      return response.status(400).json({ message: 'You cannot promote yourself.' })
    }

    const target = await User.findById(request.params.userId).select('_id name email role')
    if (!target) return response.status(404).json({ message: 'User not found.' })
    if (target.role === 'Manager') return response.status(409).json({ message: 'This user is already a Manager.' })
    target.role = 'Manager'
    await target.save()
    return response.json({
      user: {
        id: target._id.toString(),
        name: target.name,
        email: target.email,
        role: target.role,
      },
    })
  } catch (error) {
    return next(error)
  }
})

export default router
