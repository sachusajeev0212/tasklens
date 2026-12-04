const offsetDate = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
};

export const initialCategories = [
  { id: 1, name: "Frontend", color: "#3b82f6", badge: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
  { id: 2, name: "Backend", color: "#10b981", badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" },
  { id: 3, name: "Design", color: "#8b5cf6", badge: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800" },
  { id: 4, name: "DevOps", color: "#f59e0b", badge: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800" },
  { id: 5, name: "QA Testing", color: "#ec4899", badge: "bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300 border-pink-200 dark:border-pink-800" }
];

export const initialMembers = [
  {
    id: 'demo-manager-1',
    name: 'Sarah Jenkins',
    email: 'manager@teamtask.dev',
    role: 'manager',
    department: 'Engineering Management',
    designation: 'Engineering Manager',
    active: true
  },
  {
    id: 'demo-emp-1',
    name: 'Alex Rivera',
    email: 'alex@teamtask.dev',
    role: 'employee',
    department: 'Frontend',
    designation: 'Senior React Developer',
    active: true
  },
  {
    id: 'demo-emp-2',
    name: 'Priya Nair',
    email: 'priya@teamtask.dev',
    role: 'employee',
    department: 'Backend',
    designation: 'Node.js & MongoDB Engineer',
    active: true
  },
  {
    id: 'demo-emp-3',
    name: 'Marcus Chen',
    email: 'marcus@teamtask.dev',
    role: 'employee',
    department: 'QA & DevOps',
    designation: 'QA & Release Engineer',
    active: true
  }
];

export const initialTasks = [
  {
    id: 'local-1',
    title: 'Implement role-based dashboard navigation with React Router',
    description: 'Configure protected routes for Manager and Employee portals with clean role guards.',
    status: 'In Progress',
    priority: 'High',
    category: 'Frontend',
    sprint: 'Sprint 24',
    dueDate: offsetDate(3),
    assigneeId: 'demo-emp-1',
    assignee: { id: 'demo-emp-1', name: 'Alex Rivera', email: 'alex@teamtask.dev', department: 'Frontend' },
    tags: ['React', 'Router', 'RBAC'],
    subtasks: [
      { id: 101, title: 'Set up BrowserRouter and route guards', completed: true },
      { id: 102, title: 'Build Employee Dashboard view', completed: false }
    ],
    comments: []
  },
  {
    id: 'local-2',
    title: 'Migrate REST persistence to MongoDB Atlas schemas',
    description: 'Create Mongoose models for Users, Tasks, Categories, and Notifications.',
    status: 'Completed',
    priority: 'Urgent',
    category: 'Backend',
    sprint: 'Sprint 24',
    dueDate: offsetDate(-1),
    assigneeId: 'demo-emp-2',
    assignee: { id: 'demo-emp-2', name: 'Priya Nair', email: 'priya@teamtask.dev', department: 'Backend' },
    tags: ['MongoDB', 'Express', 'Mongoose'],
    subtasks: [
      { id: 201, title: 'Configure Mongoose Atlas connection', completed: true },
      { id: 202, title: 'Add JWT authentication endpoints', completed: true }
    ],
    comments: []
  },
  {
    id: 'local-3',
    title: 'Fix overdue notification badge and deadline reminder timing',
    description: 'Ensure overdue tasks surface clearly in both Manager and Employee dashboards.',
    status: 'To Do',
    priority: 'Urgent',
    category: 'Frontend',
    sprint: 'Sprint 24',
    dueDate: offsetDate(-2),
    assigneeId: 'demo-emp-1',
    assignee: { id: 'demo-emp-1', name: 'Alex Rivera', email: 'alex@teamtask.dev', department: 'Frontend' },
    tags: ['Deadlines', 'Alerts'],
    subtasks: [
      { id: 301, title: 'Audit date comparison logic', completed: false },
      { id: 302, title: 'Add overdue filter pill', completed: false }
    ],
    comments: []
  },
  {
    id: 'local-4',
    title: 'End-to-end regression suite for Kanban drag-and-drop',
    description: 'Verify status transitions persist in MongoDB Atlas and fallback cleanly to Local Storage.',
    status: 'To Do',
    priority: 'High',
    category: 'QA Testing',
    sprint: 'Sprint 24',
    dueDate: offsetDate(5),
    assigneeId: 'demo-emp-3',
    assignee: { id: 'demo-emp-3', name: 'Marcus Chen', email: 'marcus@teamtask.dev', department: 'QA & DevOps' },
    tags: ['QA', 'Kanban'],
    subtasks: [],
    comments: []
  }
];
