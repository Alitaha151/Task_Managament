import { Router } from 'express'
import {
  addTaskComment,
  createTask,
  deleteTask,
  downloadTaskAttachment,
  listTasks,
  updateTask,
  uploadTaskAttachment,
} from '../controllers/taskController.js'
import { requireAuth, requireManager } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listTasks)
router.post('/', requireAuth, requireManager, createTask)
router.patch('/:taskId', requireAuth, updateTask)
router.delete('/:taskId', requireAuth, deleteTask)
router.post('/:taskId/comments', requireAuth, addTaskComment)
router.post('/:taskId/attachments', requireAuth, uploadTaskAttachment)
router.get('/:taskId/attachments/:attachmentId', requireAuth, downloadTaskAttachment)

export default router
