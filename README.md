# Stride — Team task management

Stride is a full-stack task-management app with employee and manager access, task assignment, priority and status tracking, start and due dates, subtasks, comments, file attachments, deadline notifications, a task list, Kanban board, calendar, Gantt chart, and team reports.

The React application and static assets are in `Frontend/`; the Express API is in `Backend/`.

Backend code is separated by responsibility: `Backend/controllers/` contains request handlers and application logic, `Backend/routes/` maps HTTP endpoints to middleware and controllers, `Backend/models/` defines MongoDB schemas, and `Backend/middleware/` contains shared request middleware.

## Requirements

- Node.js 20.19 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Configure

Create a `.env` file in the repository root with these variables:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/stride
JWT_SECRET=replace-with-a-private-random-secret-at-least-32-characters
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Set `MONGODB_URI` to your database connection string and replace `JWT_SECRET` with a private random value of at least 32 characters. Keep `.env` out of source control.

For example, generate a secret with Node:

```sh
node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(48).toString('base64url'))"
```

Public registration always creates an Employee. Bootstrap the first Manager by registering their account and promoting it with an authorized MongoDB administrator connection:

```sh
mongosh "<MONGODB_URI>" --eval 'db.users.updateOne({ email: "manager@company.com" }, { $set: { role: "Manager" } })'
```

After that, an authenticated Manager can promote other registered users through `POST /api/users/:userId/promote`. Public registration never grants Manager privileges.

## Run locally

Start the API and React development server in separate terminals:

```sh
npm run server
npm run dev
```

Vite proxies `/api` requests to the Node API on port `3000`. To serve a production build from Express:

```sh
npm run build
npm start
```

## Features

- Employee registration and sign-in; new accounts are Employees by default.
- Managers can create and assign tasks, review team performance, and promote employees.
- Employees can view tasks assigned to them or created by them, update status, maintain subtasks, comment, and share supported files.
- Priorities: Low, Medium, High, Urgent. Stored statuses: Pending, In Progress, Completed. Overdue is calculated automatically when an incomplete task's due date has passed.
- Attachments support PDF, common image formats, plain text, and CSV; 2 MB per file and 8 MB total per task.
- Deadline alerts are shown in the app for overdue tasks and tasks due within seven days.

## API and data model

See [API reference](./docs/API.md) and [MongoDB data model](./docs/DATA_MODEL.md).

Main routes:

- `POST /api/auth/register` — create an Employee account
- `POST /api/auth/login` — start an authenticated session
- `POST /api/auth/logout` — clear the session
- `GET /api/auth/me` — retrieve the current account
- `GET /api/tasks`, `POST /api/tasks` (Managers only), `PATCH /api/tasks/:taskId`, `DELETE /api/tasks/:taskId` — list and manage accessible tasks
- `POST /api/tasks/:taskId/comments` — add a task comment
- `POST /api/tasks/:taskId/attachments`, `GET /api/tasks/:taskId/attachments/:attachmentId` — upload and download task files
- `GET /api/users` — list assignable users (all users for Managers; self for Employees)
- `POST /api/users/:userId/promote` — promote an Employee to Manager (Managers only)
- `GET /api/health` — API health check

Sessions use signed, HTTP-only cookies. Passwords are hashed before storage. Employees can access tasks they created or are assigned; Managers can view workspace tasks and assign tasks to teammates. Task, subtask, status, comments, and attachments persist in MongoDB.

## Deployment

Deployment steps for Vercel (frontend) and Render (API) are in [DEPLOYMENT.md](./DEPLOYMENT.md). Configure MongoDB and hosting accounts before deployment; this repository does not include production credentials or a live URL.

## Checks

```sh
npm run lint
npm run build
```
