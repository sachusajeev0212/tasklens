const bcrypt = require('bcryptjs');
const Category = require('../models/Category');
const User = require('../models/User');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

const offsetDate = (daysOffset) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().slice(0, 10);
};

const seedCategories = async () => {
  if (await Category.exists({})) return;

  await Category.insertMany([
    { name: 'Frontend', color: '#3b82f6', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
    { name: 'Backend', color: '#10b981', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
    { name: 'Design', color: '#8b5cf6', badge: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800' },
    { name: 'DevOps', color: '#f59e0b', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
    { name: 'QA Testing', color: '#ec4899', badge: 'bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300 border-pink-200 dark:border-pink-800' }
  ]);
};

const seedUsersAndTasks = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    const managerHash = await bcrypt.hash('Manager@123', 10);
    const employeeHash = await bcrypt.hash('Employee@123', 10);

    await User.insertMany([
      {
        name: 'Sarah Jenkins',
        email: 'manager@teamtask.dev',
        passwordHash: managerHash,
        role: 'manager',
        department: 'Engineering Management',
        designation: 'Engineering Manager'
      },
      {
        name: 'Alex Rivera',
        email: 'alex@teamtask.dev',
        passwordHash: employeeHash,
        role: 'employee',
        department: 'Frontend',
        designation: 'Senior React Developer'
      },
      {
        name: 'Priya Nair',
        email: 'priya@teamtask.dev',
        passwordHash: employeeHash,
        role: 'employee',
        department: 'Backend',
        designation: 'Node.js & MongoDB Engineer'
      },
      {
        name: 'Marcus Chen',
        email: 'marcus@teamtask.dev',
        passwordHash: employeeHash,
        role: 'employee',
        department: 'QA & DevOps',
        designation: 'QA & Release Engineer'
      }
    ]);
  }

  const [manager, alex, priya, marcus] = await Promise.all([
    User.findOne({ email: 'manager@teamtask.dev' }),
    User.findOne({ email: 'alex@teamtask.dev' }),
    User.findOne({ email: 'priya@teamtask.dev' }),
    User.findOne({ email: 'marcus@teamtask.dev' })
  ]);

  if (!manager || !alex || !priya || !marcus) return;

  const existingTasks = await Task.countDocuments();
  if (existingTasks > 0) return;

  const seededTasks = await Task.insertMany([
    {
      title: 'Implement role-based dashboard navigation with React Router',
      description: 'Configure protected routes for Manager and Employee portals with clean role guards and responsive sidebar.',
      status: 'In Progress',
      priority: 'High',
      category: 'Frontend',
      sprint: 'Sprint 24',
      dueDate: offsetDate(3),
      assigneeId: String(alex._id),
      assignee: { id: String(alex._id), name: alex.name, email: alex.email, department: alex.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['React', 'Router', 'RBAC'],
      subtasks: [
        { id: 101, title: 'Set up BrowserRouter and route guards', completed: true },
        { id: 102, title: 'Build Employee Dashboard view', completed: false }
      ],
      comments: [
        {
          id: 'c-1',
          authorId: String(manager._id),
          authorName: manager.name,
          authorRole: 'manager',
          text: 'Please prioritize the mobile sidebar drawer transition as well.',
          createdAt: new Date()
        }
      ]
    },
    {
      title: 'Migrate REST persistence to MongoDB Atlas schemas',
      description: 'Create Mongoose models for Users, Tasks, Categories, and Notifications with JWT auth middleware.',
      status: 'Completed',
      priority: 'Urgent',
      category: 'Backend',
      sprint: 'Sprint 24',
      dueDate: offsetDate(-1),
      assigneeId: String(priya._id),
      assignee: { id: String(priya._id), name: priya.name, email: priya.email, department: priya.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['MongoDB', 'Express', 'Mongoose'],
      subtasks: [
        { id: 201, title: 'Configure Mongoose Atlas connection', completed: true },
        { id: 202, title: 'Add JWT authentication endpoints', completed: true }
      ],
      resolvedAt: new Date()
    },
    {
      title: 'Fix overdue notification badge and deadline reminder timing',
      description: 'Ensure overdue tasks surface clearly in both Manager and Employee dashboards with pulsing warnings.',
      status: 'To Do',
      priority: 'Urgent',
      category: 'Frontend',
      sprint: 'Sprint 24',
      dueDate: offsetDate(-2),
      assigneeId: String(alex._id),
      assignee: { id: String(alex._id), name: alex.name, email: alex.email, department: alex.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['Deadlines', 'UI', 'Alerts'],
      subtasks: [
        { id: 301, title: 'Audit UTC vs local date comparisons', completed: false },
        { id: 302, title: 'Add overdue filter tab', completed: false }
      ]
    },
    {
      title: 'Optimize task aggregation queries for team productivity view',
      description: 'Compute completion rate, overdue counts, and active workload per employee cleanly.',
      status: 'In Review',
      priority: 'Medium',
      category: 'Backend',
      sprint: 'Sprint 24',
      dueDate: offsetDate(2),
      assigneeId: String(priya._id),
      assignee: { id: String(priya._id), name: priya.name, email: priya.email, department: priya.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['Analytics', 'API'],
      subtasks: [
        { id: 401, title: 'Aggregate task counts by assigneeId', completed: true },
        { id: 402, title: 'Verify edge case for unassigned tasks', completed: false }
      ]
    },
    {
      title: 'End-to-end regression suite for Kanban drag-and-drop & CSV export',
      description: 'Verify status transitions persist in MongoDB Atlas and fallback cleanly to Local Storage when offline.',
      status: 'To Do',
      priority: 'High',
      category: 'QA Testing',
      sprint: 'Sprint 24',
      dueDate: offsetDate(5),
      assigneeId: String(marcus._id),
      assignee: { id: String(marcus._id), name: marcus.name, email: marcus.email, department: marcus.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['QA', 'Kanban', 'Export'],
      subtasks: [
        { id: 501, title: 'Test Manager task CRUD flow', completed: false },
        { id: 502, title: 'Test Employee status update restrictions', completed: false }
      ]
    },
    {
      title: 'Configure CI/CD health checks and Render deployment blueprint',
      description: 'Verify VITE_API_URL and CORS origin whitelist for production deployment.',
      status: 'Completed',
      priority: 'Low',
      category: 'DevOps',
      sprint: 'Sprint 23',
      dueDate: offsetDate(-4),
      assigneeId: String(marcus._id),
      assignee: { id: String(marcus._id), name: marcus.name, email: marcus.email, department: marcus.department },
      createdBy: { id: String(manager._id), name: manager.name },
      tags: ['DevOps', 'Render'],
      subtasks: [
        { id: 601, title: 'Validate health check route', completed: true }
      ],
      resolvedAt: new Date()
    }
  ]);

  const existingNotifs = await Notification.countDocuments();
  if (existingNotifs === 0 && seededTasks.length > 0) {
    await Notification.insertMany([
      {
        title: 'Welcome to TeamTask MERN',
        message: 'Connected to MongoDB Atlas with seeded Manager and Employee workspaces.',
        type: 'info',
        read: false,
        time: 'Just now'
      },
      {
        title: 'Overdue Task Alert',
        message: `"${seededTasks[2].title}" is past due and assigned to ${alex.name}.`,
        type: 'alert',
        taskId: String(seededTasks[2]._id),
        recipientId: String(alex._id),
        read: false,
        time: 'Today'
      }
    ]);
  }
};

const seedInitialData = async () => {
  await seedCategories();
  await seedUsersAndTasks();
};

module.exports = { seedInitialData };
