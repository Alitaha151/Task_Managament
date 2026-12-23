import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import Task from './models/Task.js'
import authRoutes from './routes/auth.js'
import taskRoutes from './routes/tasks.js'
import userRoutes from './routes/users.js'

const app = express()
const port = Number(process.env.PORT) || 3000
const currentDir = path.dirname(fileURLToPath(import.meta.url))
const clientDist = path.resolve(currentDir, '../Frontend/dist')

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.')
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a secret of at least 32 characters.')
}

app.disable('x-powered-by')
app.use(helmet())
app.use(express.json({ limit: '4mb' }))
app.use(cookieParser())
const allowedOrigins = (process.env.FRONTEND_URL || '').split(',').map((origin) => origin.trim()).filter(Boolean)
app.use((request, response, next) => {
  const origin = request.get('Origin')
  if (origin && allowedOrigins.includes(origin)) {
    response.set('Access-Control-Allow-Origin', origin)
    response.set('Access-Control-Allow-Credentials', 'true')
    response.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
    response.set('Access-Control-Allow-Headers', 'Content-Type')
    response.vary('Origin')
  }
  if (request.method === 'OPTIONS') return response.sendStatus(!origin || allowedOrigins.includes(origin) ? 204 : 403)
  return next()
})
app.get('/api/health', (request, response) => response.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)

app.use('/api', (request, response) => response.status(404).json({ message: 'API route not found.' }))

app.use(express.static(clientDist, { index: false }))
app.get(/.*/, (request, response, next) => {
  response.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) next(error)
  })
})

app.use((error, request, response, next) => {
  if (response.headersSent) return next(error)
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Request body must contain valid JSON.' })
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ message: 'Request body is too large.' })
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return response.status(400).json({ message: 'Submitted data is invalid.' })
  }
  console.error(error)
  return response.status(500).json({ message: 'An unexpected server error occurred.' })
})

try {
  await mongoose.connect(process.env.MONGODB_URI)
  await Promise.all([
    Task.updateMany({ status: 'To do' }, { $set: { status: 'Pending' } }),
    Task.updateMany({ status: { $in: ['In progress', 'In review'] } }, { $set: { status: 'In Progress' } }),
    Task.updateMany({ status: 'Done' }, { $set: { status: 'Completed' } }),
  ])
  app.listen(port, () => console.log(`Stride API listening on http://localhost:${port}`))
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message)
  process.exitCode = 1
}
