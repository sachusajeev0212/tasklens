# TaskLens — Agile Task & Project Management System

> A modern task management application built with React, Tailwind CSS, Express, and MongoDB.

---

## 🌟 Resume Highlights & Key Features

- **Agile Kanban Board with Native Drag & Drop**: Real-time card dragging across 4 workflow stages (*To Do*, *In Progress*, *In Review*, *Completed*) with immediate optimistic updates.
- **REST API with MongoDB persistence**: Task, category, and notification CRUD through an Express API.
- **Interactive Subtask Checklists**: Dynamic completion progress bar with automatic celebration particle effects (`canvas-confetti`) when items or tasks are finished.
- **Multi-View Modes**: 1-click toggle between **Kanban Board**, high-density **Table List View**, and **Productivity Analytics**.
- **Multi-Parameter Search & Filtering**: Real-time filtering by status, priority (Urgent, High, Medium, Low), category (Frontend, Backend, Design, DevOps, QA), and text query.
- **Overdue Task Warnings**: Real-time deadline calculation with pulsing alerts on past-due items.
- **Data Export & Portability**: Export tasks to spreadsheet CSV or JSON backup.
- **Theme Switching**: Dark Mode and Light Mode with instant toggle and `localStorage` persistence.
- **Offline fallback**: The frontend can use browser storage when the backend is unavailable.

---

## 📁 Project Structure

```
d:/luminar/TaskLens/
├── TaskLens-se/                  # Express + MongoDB REST API
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── TaskLens-fe/                  # React + Tailwind CSS Frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── BaseUrl.js            # API URL from VITE_API_URL
        ├── services/
        │   ├── commonApi.js      # Axios wrapper (Luminar pattern)
        │   ├── axiosConfig.js    # Compatible alias
        │   ├── mockData.js       # Fallback offline seed data
        │   └── allApis.js        # Full CRUD API methods
        ├── utils/
        │   └── helpers.js        # Date helpers, priority badges, confetti, CSV export
        ├── context/
        │   └── TaskContext.jsx   # Global task state & filter dispatchers
        ├── components/
        │   ├── Navbar.jsx        # Top header with search, export, theme toggle
        │   ├── StatsOverview.jsx # 5 KPI summary cards
        │   ├── FilterBar.jsx     # Status tabs, priority & category filters, view switcher
        │   ├── KanbanBoard.jsx   # 4-column drag & drop board
        │   ├── KanbanColumn.jsx  # Column drop zone & card container
        │   ├── TaskCard.jsx      # Draggable card with subtasks & due dates
        │   ├── TaskListView.jsx  # High-density sortable table
        │   ├── AnalyticsView.jsx # Productivity breakdown by category & priority
        │   ├── TaskModal.jsx     # Create & edit task modal
        │   ├── TaskDetailsModal.jsx # Task viewer with interactive subtask checkboxes
        │   └── DeleteConfirmModal.jsx # Confirmation dialog before deleting
        ├── App.jsx
        └── main.jsx
```

---

## 🚀 How to Run the Project

### 1. Configure and start the backend (`TaskLens-se`)
```powershell
cd "d:\luminar\TaskLens\TaskLens-se"
npm install
# Copy .env.example to .env and set MONGO_URI to your MongoDB connection string
npm start
```
> API runs on **`http://localhost:5000`**.

### 2. Start Frontend (`TaskLens-fe`)
```powershell
cd "d:\luminar\TaskLens\TaskLens-fe"
npm install
npm run dev
```
> Open **`http://localhost:5174`** in your browser.

For GitHub and Render deployment, follow [DEPLOYMENT.md](./DEPLOYMENT.md).
