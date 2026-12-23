# Stride REST API

The API is served under `/api`. Requests and responses use JSON unless a file is being downloaded. Authenticated endpoints require the `stride_session` HTTP-only cookie returned by registration or login. In production, set `FRONTEND_URL` to the exact frontend origin (comma-separated if multiple origins are required).

## Authentication

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create an Employee account (`name`, `email`, `password`) |
| POST | `/auth/login` | Public | Sign in (`email`, `password`) |
| POST | `/auth/logout` | Public | Clear the session cookie |
| GET | `/auth/me` | Signed in | Return the current user |

Passwords must be at least 8 characters and at most 72 UTF-8 bytes. Registration does not accept a role; Managers must be provisioned by an administrator or promoted by an existing Manager.

## Tasks

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/tasks` | Signed in | List tasks visible to the current user |
| POST | `/tasks` | Signed in | Create a task; Managers may set `assigneeId`, Employees create tasks for themselves |
| PATCH | `/tasks/:taskId` | Signed in and task-visible | Update task fields |
| DELETE | `/tasks/:taskId` | Manager or creator | Delete a task |
| POST | `/tasks/:taskId/comments` | Signed in and task-visible | Add a comment (`message`) |
| POST | `/tasks/:taskId/attachments` | Signed in and task-visible | Add a file (`name`, `contentType`, base64 `data`) |
| GET | `/tasks/:taskId/attachments/:attachmentId` | Signed in and task-visible | Download an attachment |

Task fields include `title`, `description`, `project`, `priority`, `status`, `startDate`, `dueDate`, `assigneeId`, and `subtasks`. Dates use `YYYY-MM-DD`; a start date cannot be later than the due date. Priorities are `Low`, `Medium`, `High`, and `Urgent`. Stored statuses are `Pending`, `In Progress`, and `Completed`. An incomplete task whose due date is before today is returned by the UI as `Overdue`; this status is derived and cannot be set directly.

Attachments are limited to PDF, JPEG/PNG/GIF/WebP images, plain text, and CSV. Each file is limited to 2 MB and all files on one task to 8 MB. File bytes are stored in the task document and excluded from normal task responses.

## Users

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/users` | Signed in | Managers receive all users; Employees receive their own profile |
| POST | `/users/:userId/promote` | Manager | Promote an Employee to Manager |
| GET | `/health` | Public | Health check (`{ "status": "ok" }`) |

Errors use a JSON object with a `message` field. Common status codes are 400 (invalid input), 401 (not signed in), 403 (role restriction), 404 (not found or not visible), 409 (duplicate account), and 413 (request/file too large).
