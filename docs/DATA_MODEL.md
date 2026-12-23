# MongoDB data model

Stride uses Mongoose models in `Backend/models/`.

## User

| Field | Type | Constraints |
| --- | --- | --- |
| `name` | String | Required, 2–80 characters |
| `email` | String | Required, unique, lowercased, max 254 characters |
| `password` | String | Required, bcrypt-hashed before save, not selected by default |
| `role` | String | `Employee` or `Manager`; public registration defaults to `Employee` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose timestamps |

## Task

| Field | Type | Description |
| --- | --- | --- |
| `title` | String | Required, max 200 characters |
| `description` | String | Optional, max 10,000 characters |
| `project` | String | Optional, defaults to `General` |
| `priority` | String | `Low`, `Medium`, `High`, or `Urgent` |
| `status` | String | `Pending`, `In Progress`, or `Completed`; overdue is derived from `dueDate` |
| `startDate`, `dueDate` | Date or null | Optional task schedule; start must not follow due |
| `assignee` | User reference | Required; who owns the task |
| `createdBy` | User reference | Required; task creator |
| `subtasks` | Embedded documents | `text` (max 300) and `done` |
| `comments` | Embedded documents | User reference, message (max 3,000), timestamps |
| `attachments` | Embedded documents | File name, media type, byte size, binary data, uploader, timestamps |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose timestamps |

Indexes support listing by assignee or creator, ordered by most recently updated. Attachment bytes are excluded from normal queries and JSON responses; downloads require task visibility and authentication.
