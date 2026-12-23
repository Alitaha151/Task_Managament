# Deployment guide

The frontend is a Vite/React app deployed on Vercel. The Express/MongoDB API can be deployed on Render; `render.yaml` provides the API service blueprint. Provision a MongoDB database (for example, MongoDB Atlas) separately.

## 1. Deploy the API

1. Push this repository to GitHub and connect it to Render.
2. Create a Blueprint deployment from `render.yaml` or create a Node web service with build command `npm ci` and start command `npm start`.
3. Add `MONGODB_URI` using a least-privilege MongoDB database user. Set `JWT_SECRET` to a private random value of at least 32 characters.
4. After the frontend is deployed, set `FRONTEND_URL` to its exact HTTPS origin (no trailing slash). Multiple allowed origins can be comma-separated.
5. Confirm `https://<api-host>/api/health` returns `{"status":"ok"}`.

## 2. Deploy the frontend

1. Import the same GitHub repository into Vercel. Keep the project root at the repository root.
2. The included `vercel.json` uses `npm run build` and publishes `Frontend/dist`.
3. Set the Vercel environment variable `VITE_API_URL` to the API origin, for example `https://<api-host>` (do not append `/api`).
4. Redeploy after setting environment variables, then verify registration and sign-in against the deployed API.

The API sets secure cross-site cookies in production and only allows configured frontend origins. Some browsers block third-party cookies between unrelated hosting domains; for reliable sessions, use custom frontend/API subdomains under the same registrable domain or configure a same-origin API proxy.

## 3. Bootstrap a Manager

Register an account through the app. An authorized database administrator can promote the first account with:

```sh
mongosh "<MONGODB_URI>" --eval 'db.users.updateOne({ email: "manager@company.com" }, { $set: { role: "Manager" } })'
```

Managers can promote later Employees from the Reports page. Never give Manager privileges through public registration.

## Local demo checklist

1. Register an Employee and verify the account cannot assign tasks to other users.
2. Promote a test account to Manager and sign in as that Manager.
3. Create and assign tasks with different priorities, start dates, and deadlines.
4. Track tasks on the list, Kanban board, calendar, and Gantt chart; complete subtasks and add comments.
5. Upload and download a supported attachment, then confirm deadline alerts and team reports.

## Submission status

Hosting accounts, a production MongoDB URI, and a public repository URL must be supplied by the project owner. They are intentionally not embedded in source control; the live deployment URL can be added here after deployment.
