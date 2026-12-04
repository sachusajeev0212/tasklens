import confetti from 'canvas-confetti';

// Format human-readable date
export const formatDate = (dateStr) => {
  if (!dateStr) return 'No due date';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

// Check if task is overdue
export const isOverdue = (dateStr, status) => {
  if (!dateStr || status === 'Completed') return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateStr < today;
};

// Priority badge styles
export const priorityConfig = {
  Urgent: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    dot: 'bg-rose-500',
  },
  High: {
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800',
    dot: 'bg-orange-500',
  },
  Medium: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
  },
  Low: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
};

// Status columns config
export const statusColumns = [
  { id: 'To Do', title: 'To Do', color: 'border-slate-300 dark:border-slate-700', headerBg: 'bg-slate-100 dark:bg-slate-800/80', badge: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
  { id: 'In Progress', title: 'In Progress', color: 'border-blue-300 dark:border-blue-700', headerBg: 'bg-blue-50/80 dark:bg-blue-950/40', badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' },
  { id: 'In Review', title: 'In Review', color: 'border-amber-300 dark:border-amber-700', headerBg: 'bg-amber-50/80 dark:bg-amber-950/40', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
  { id: 'Completed', title: 'Completed', color: 'border-emerald-300 dark:border-emerald-700', headerBg: 'bg-emerald-50/80 dark:bg-emerald-950/40', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' },
];

// Trigger confetti celebration
export const fireCelebration = () => {
  try {
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#3b82f6']
    });
  } catch (e) {}
};

// Export tasks to CSV
export const exportTasksToCSV = (tasks) => {
  const headers = ['ID', 'Title', 'Description', 'Status', 'Priority', 'Category', 'Due Date', 'Subtasks Progress'];
  const rows = tasks.map((t) => {
    const subtaskDone = t.subtasks?.filter(s => s.completed).length || 0;
    const subtaskTotal = t.subtasks?.length || 0;
    return [
      t.id,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.status,
      t.priority,
      t.category,
      t.dueDate || 'N/A',
      `"${subtaskDone}/${subtaskTotal}"`
    ];
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `tasklens_tasks_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Export tasks to JSON backup
export const exportTasksToJSON = (tasks) => {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(tasks, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `tasklens_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};
