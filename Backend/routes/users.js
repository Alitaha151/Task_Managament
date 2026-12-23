import { Router } from 'express'
import { listUsers, promoteUser } from '../controllers/userController.js'
import { requireAuth, requireManager } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listUsers)
router.post('/:userId/promote', requireAuth, requireManager, promoteUser)

export default router
