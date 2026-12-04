# TeamTask (TaskLens) — MERN Team Task Management System

> A full-stack MERN (MongoDB Atlas, Express, React, Node.js) team task management system with role-based Manager and Employee dashboards, React Router navigation, JWT authentication, and Local Storage offline fallback.

---

## Key Features

- **Role-Based Dashboards (React Router + JWT Auth)**:
  - **Manager Portal (`/manager`, `/manager/team`, `/manager/analytics`)**: Create, assign, edit, and delete tasks; manage team members (add, update roles, remove); filter by team member, category, priority, or status; monitor pending, in-progress, in-review, completed, and overdue tasks; inspect team productivity metrics.
  - **Employee Portal (`/employee`, `/employee/progress`)**: Personalized dashboard showing assigned tasks, upcoming and overdue deadlines, interactive subtask checklists, drag-and-drop / 1-click status updates, task comments, and personal progress tracking.
- **MongoDB Atlas Persistence + Local Storage Fallback**:
  - Express + Mongoose REST API backed by MongoDB Atlas (`users`, `tasks`, `categories`, `notifications` collections).
  - Write-through `localStorage` cache and offline fallback in the React frontend.
- **Interactive Kanban Board & Sortable Table View**:
  - Native drag-and-drop across *Pending (To Do)*, *In Progress*, *In Review*, and *Completed*, plus CSV and JSON export.

---

## Project Structure

- `TaskLens-se/` — Express + Mongoose + JWT REST API (`server.js`, `models/`, `routes/`, `middleware/`, `utils/seed.js`)
- `TaskLens-fe/` — React + Vite + React Router + Tailwind CSS frontend (`src/pages/`, `src/components/`, `src/context/`, `src/services/`)

---

## How to Run Locally with MongoDB Atlas

### 1. Backend (`TaskLens-se`)
```powershell
cd TaskLens-se
npm install
# Copy .env.example to .env and set MONGO_URI to your MongoDB Atlas connection string
npm start
```
> API runs on `http://localhost:5000`. On first connection to an empty database, `seedInitialData()` seeds default categories, demo accounts, and sample tasks.

### 2. Frontend (`TaskLens-fe`)
```powershell
cd TaskLens-fe
npm install
npm run dev
```
> Frontend runs on `http://localhost:5174`.

### Demo Accounts (Seeded on First Startup)
- **Manager**: `manager@teamtask.dev` / `Manager@123`
- **Employees**: `alex@teamtask.dev`, `priya@teamtask.dev`, `marcus@teamtask.dev` / `Employee@123`

For Render deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).
