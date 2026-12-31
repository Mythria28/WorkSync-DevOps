# WorkSync – Modular Project Structure

This version reorganizes the existing WorkSync application into smaller files while retaining its features and API behavior.

## Backend structure
- `server.js`: app setup, route mounting, database connection, global error handler.
- `models/index.js`: Mongoose models for users, projects, proposals, tasks, milestones and change requests.
- `middleware/auth.js`: JWT protection, async route wrapper and project helpers.
- `routes/auth.js`: registration, login and current-user endpoint.
- `routes/projects.js`: project CRUD and listing.
- `routes/proposals.js`: proposal submission and review.
- `routes/delivery.js`: freelancer project submission and client review.
- `routes/tasks.js`: task creation, listing, update and deletion.
- `routes/milestones.js`: milestone creation, listing and update.
- `routes/changes.js`: scope change requests.

## Frontend structure
- `src/App.jsx`: application state and workflow/controller functions.
- `src/api/client.js`: Axios client and JWT header.
- `src/utils/format.js`: currency and API error formatting.
- `src/components/AuthPage.jsx`: registration and login UI.
- `src/components/Dashboard.jsx`: project dashboard.
- `src/components/ProjectForm.jsx`: create-project form.
- `src/components/ProjectWorkspace.jsx`: proposals, delivery, tasks, milestones and change requests UI.
- `src/main.jsx`: React entry point.
- `src/style.css`: application styles.

## Setup
1. Copy `backend/.env.example` to `backend/.env` and fill in your existing MongoDB Atlas URI and a strong JWT secret.
2. Keep the frontend `.env` optional; default API URL is `http://localhost:5000/api`.
3. Backend: `cd backend`, `npm install`, `npm run dev`.
4. Frontend: `cd frontend`, `npm install`, `npm run dev`.

Keep your real `.env` files private and do not commit them. Existing MongoDB data is not reset by this code.

## Recent UI and delivery improvements
- Task and milestone status dropdowns now share the same width and height.
- Successful and failed actions display a visible toast notification.
- Assigned freelancers can attach up to 5 project-delivery files (maximum 25 MB each) when submitting work for client review.
- Uploaded files are stored in `backend/uploads/`; file metadata is stored on the project document in MongoDB. The client can open the submitted files from the project workspace.
- Clients can approve the delivery or request corrections with a review note. Requested corrections return the project to `in-progress` so the freelancer can revise and resubmit.
- Install the new backend dependency after updating: run `npm install` inside `backend`.

**Storage note:** This MVP stores uploaded files on the backend server's local `uploads` folder. For deployment to hosting with ephemeral storage, move uploads to persistent object storage (such as S3 or Cloudinary) and add file-type validation and malware scanning.
