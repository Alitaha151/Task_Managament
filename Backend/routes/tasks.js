import { Router } from 'express'
import mongoose from 'mongoose'
import Task from '../models/Task.js'
import User from '../models/User.js'
import { requireAuth, requireManager } from '../middleware/auth.js'

const router = Router()
const priorities = new Set(['Low', 'Medium', 'High', 'Urgent'])
const statuses = new Set(['Pending', 'In Progress', 'Completed'])
const attachmentTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'text/plain', 'text/csv'])
const maxAttachmentSize = 2 * 1024 * 1024
const maxTaskAttachmentSize = 8 * 1024 * 1024

function visibleTaskQuery(user) {
  if (user.role === 'Manager') return {}
  return { $or: [{ assignee: user._id }, { createdBy: user._id }] }
}

function isValidDate(value) {
  if (value === null || value === '') return true
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

function validDateRange(startDate, dueDate) {
  if (!startDate || !dueDate) return true
  return new Date(startDate).getTime() <= new Date(dueDate).getTime()
}

function validateSubtasks(value) {
  return Array.isArray(value)
    && value.length <= 100
    && value.every((item) => item && typeof item.text === 'string' && item.text.trim().length > 0 && item.text.length <= 300 && typeof item.done === 'boolean')
}

router.get('/', requireAuth, async (request, response, next) => {
  try {
    const tasks = await Task.find(visibleTaskQuery(request.user))
      .populate('assignee', 'name email role')
      .populate('comments.user', 'name')
      .sort({ updatedAt: -1 })
      .lean()
    return response.json({ tasks })
  } catch (error) {
    return next(error)
  }
})

router.post('/', requireAuth, requireManager, async (request, response, next) => {
  try {
    const { title, description = '', project = 'General', priority = 'Medium', status = 'Pending', startDate = null, dueDate = null, subtasks = [], assigneeId } = request.body
    if (typeof title !== 'string' || !title.trim() || title.length > 200) {
      return response.status(400).json({ message: 'Task title is required and must be 200 characters or fewer.' })
    }
    if (typeof description !== 'string' || description.length > 10000) {
      return response.status(400).json({ message: 'Description must be 10,000 characters or fewer.' })
    }
    if (typeof project !== 'string' || project.length > 120 || !priorities.has(priority) || !statuses.has(status)) {
      return response.status(400).json({ message: 'Task project, priority, or status is invalid.' })
    }
    if (!isValidDate(startDate) || !isValidDate(dueDate) || !validDateRange(startDate, dueDate)) {
      return response.status(400).json({ message: 'Start date and due date are invalid or out of order.' })
    }
    if (!validateSubtasks(subtasks)) return response.status(400).json({ message: 'Subtasks are invalid.' })

    const targetAssigneeId = request.user.role === 'Manager' && assigneeId ? assigneeId : request.user._id
    if (!mongoose.isValidObjectId(targetAssigneeId)) return response.status(400).json({ message: 'Assignee is invalid.' })
    const assignee = await User.findById(targetAssigneeId).select('_id')
    if (!assignee) return response.status(400).json({ message: 'Selected assignee does not exist.' })

    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),
      project: project.trim() || 'General',
      priority,
      status,
      startDate: startDate ? new Date(startDate) : null,
      dueDate: dueDate ? new Date(dueDate) : null,
      subtasks: subtasks.map(({ text, done }) => ({ text: text.trim(), done })),
      assignee: assignee._id,
      createdBy: request.user._id,
    })
    await task.populate('assignee', 'name email role')
    return response.status(201).json({ task })
  } catch (error) {
    return next(error)
  }
})

router.patch('/:taskId', requireAuth, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.taskId)) return response.status(404).json({ message: 'Task not found.' })
    const task = await Task.findOne({ _id: request.params.taskId, ...visibleTaskQuery(request.user) })
    if (!task) return response.status(404).json({ message: 'Task not found.' })

    const { title, description, project, priority, status, startDate, dueDate, subtasks, assigneeId } = request.body
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim() || title.length > 200) return response.status(400).json({ message: 'Task title is invalid.' })
      task.title = title.trim()
    }
    if (description !== undefined) {
      if (typeof description !== 'string' || description.length > 10000) return response.status(400).json({ message: 'Description is invalid.' })
      task.description = description.trim()
    }
    if (project !== undefined) {
      if (typeof project !== 'string' || project.length > 120) return response.status(400).json({ message: 'Project name is invalid.' })
      task.project = project.trim() || 'General'
    }
    if (priority !== undefined) {
      if (!priorities.has(priority)) return response.status(400).json({ message: 'Priority is invalid.' })
      task.priority = priority
    }
    if (status !== undefined) {
      if (!statuses.has(status)) return response.status(400).json({ message: 'Status is invalid.' })
      task.status = status
    }
    if (startDate !== undefined) {
      if (!isValidDate(startDate)) return response.status(400).json({ message: 'Start date is invalid.' })
      task.startDate = startDate ? new Date(startDate) : null
    }
    if (dueDate !== undefined) {
      if (!isValidDate(dueDate)) return response.status(400).json({ message: 'Due date is invalid.' })
      task.dueDate = dueDate ? new Date(dueDate) : null
    }
    if (!validDateRange(task.startDate, task.dueDate)) {
      return response.status(400).json({ message: 'Start date must be on or before the due date.' })
    }
    if (subtasks !== undefined) {
      if (!validateSubtasks(subtasks)) return response.status(400).json({ message: 'Subtasks are invalid.' })
      task.subtasks = subtasks.map(({ text, done }) => ({ text: text.trim(), done }))
    }
    if (assigneeId !== undefined) {
      if (request.user.role !== 'Manager') return response.status(403).json({ message: 'Only managers can reassign tasks.' })
      if (!mongoose.isValidObjectId(assigneeId)) return response.status(400).json({ message: 'Assignee is invalid.' })
      const assignee = await User.findById(assigneeId).select('_id')
      if (!assignee) return response.status(400).json({ message: 'Selected assignee does not exist.' })
      task.assignee = assignee._id
    }

    await task.save()
    await task.populate('assignee', 'name email role')
    await task.populate('comments.user', 'name')
    return response.json({ task })
  } catch (error) {
    return next(error)
  }
})

router.delete('/:taskId', requireAuth, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.taskId)) return response.status(404).json({ message: 'Task not found.' })
    const task = await Task.findOne({ _id: request.params.taskId, ...visibleTaskQuery(request.user) })
    if (!task) return response.status(404).json({ message: 'Task not found.' })
    if (request.user.role !== 'Manager' && task.createdBy.toString() !== request.user._id.toString()) {
      return response.status(403).json({ message: 'Only the task creator or a Manager can delete this task.' })
    }
    await task.deleteOne()
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
})

router.post('/:taskId/comments', requireAuth, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.taskId)) return response.status(404).json({ message: 'Task not found.' })
    const task = await Task.findOne({ _id: request.params.taskId, ...visibleTaskQuery(request.user) })
    if (!task) return response.status(404).json({ message: 'Task not found.' })
    const { message } = request.body
    if (typeof message !== 'string' || !message.trim() || message.length > 3000) {
      return response.status(400).json({ message: 'Comment must be between 1 and 3,000 characters.' })
    }
    task.comments.push({ user: request.user._id, message: message.trim() })
    await task.save()
    await task.populate('assignee', 'name email role')
    await task.populate('comments.user', 'name')
    return response.status(201).json({ task })
  } catch (error) {
    return next(error)
  }
})

router.post('/:taskId/attachments', requireAuth, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.taskId)) return response.status(404).json({ message: 'Task not found.' })
    const task = await Task.findOne({ _id: request.params.taskId, ...visibleTaskQuery(request.user) })
    if (!task) return response.status(404).json({ message: 'Task not found.' })

    const { name, contentType, data } = request.body
    const safeName = typeof name === 'string' ? name.replace(/[\\/\r\n\0]/g, '').trim() : ''
    const validBase64 = typeof data === 'string'
      && data.length <= Math.ceil(maxAttachmentSize / 3) * 4
      && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(data)
    if (!safeName || safeName.length > 180 || !attachmentTypes.has(contentType) || !validBase64) {
      return response.status(400).json({ message: 'Attachment name, file type, or data is invalid.' })
    }

    const fileData = Buffer.from(data, 'base64')
    if (!fileData.length || fileData.length > maxAttachmentSize || task.attachments.reduce((sum, item) => sum + item.size, 0) + fileData.length > maxTaskAttachmentSize) {
      return response.status(413).json({ message: 'Each file is limited to 2 MB and each task to 8 MB of attachments.' })
    }
    task.attachments.push({ name: safeName, contentType, size: fileData.length, data: fileData, uploadedBy: request.user._id })
    await task.save()
    await task.populate('assignee', 'name email role')
    await task.populate('comments.user', 'name')
    return response.status(201).json({ task })
  } catch (error) {
    return next(error)
  }
})

router.get('/:taskId/attachments/:attachmentId', requireAuth, async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.taskId) || !mongoose.isValidObjectId(request.params.attachmentId)) {
      return response.status(404).json({ message: 'Attachment not found.' })
    }
    const task = await Task.findOne({ _id: request.params.taskId, ...visibleTaskQuery(request.user) }).select('+attachments.data')
    if (!task) return response.status(404).json({ message: 'Attachment not found.' })
    const attachment = task.attachments.id(request.params.attachmentId)
    if (!attachment) return response.status(404).json({ message: 'Attachment not found.' })
    const filename = attachment.name.replace(/["\\\r\n]/g, '_')
    response.set({
      'Content-Type': attachment.contentType,
      'Content-Length': attachment.size,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'X-Content-Type-Options': 'nosniff',
    })
    return response.send(attachment.data)
  } catch (error) {
    return next(error)
  }
})

export default router
