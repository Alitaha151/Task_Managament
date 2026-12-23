import mongoose from 'mongoose'

const subtaskSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 300 },
  done: { type: Boolean, default: false },
}, { _id: true })

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
}, { timestamps: true })

const attachmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  contentType: { type: String, required: true, maxlength: 100 },
  size: { type: Number, required: true, min: 1, max: 2 * 1024 * 1024 },
  data: { type: Buffer, required: true, select: false },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, {
  timestamps: true,
  toJSON: {
    transform(_document, result) {
      delete result.data
      return result
    },
  },
})

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 10000, default: '' },
  project: { type: String, trim: true, maxlength: 120, default: 'General' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  startDate: { type: Date, default: null },
  dueDate: { type: Date, default: null },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subtasks: { type: [subtaskSchema], default: [] },
  comments: { type: [commentSchema], default: [] },
  attachments: { type: [attachmentSchema], default: [] },
}, { timestamps: true })

taskSchema.index({ assignee: 1, updatedAt: -1 })
taskSchema.index({ createdBy: 1, updatedAt: -1 })

export default mongoose.model('Task', taskSchema)
