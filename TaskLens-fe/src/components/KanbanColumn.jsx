import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';

const columnTheme = {
  'To Do': {
    dot: 'bg-slate-500',
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    bg: 'bg-slate-100/60 dark:bg-slate-900/40',
    border: 'border-slate-200/80 dark:border-slate-800',
    label: 'Pending (To Do)'
  },
  'In Progress': {
    dot: 'bg-amber-500',
    badge: 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50/20 dark:bg-slate-900/40',
    border: 'border-amber-200/50 dark:border-slate-800',
    label: 'In Progress'
  },
  'In Review': {
    dot: 'bg-purple-500',
    badge: 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
    bg: 'bg-purple-50/20 dark:bg-slate-900/40',
    border: 'border-purple-200/50 dark:border-slate-800',
    label: 'In Review'
  },
  'Completed': {
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50/20 dark:bg-slate-900/40',
    border: 'border-emerald-200/50 dark:border-slate-800',
    label: 'Completed'
  }
};

const KanbanColumn = ({ column, tasks = [] }) => {
  const { moveTaskStatus, openCreateModal } = useTasks();
  const { isManager } = useAuth();
  const [isDragOver, setIsDragOver] = useState(false);

  const theme = columnTheme[column.id] || columnTheme['To Do'];

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      moveTaskStatus(taskId, column.id);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col rounded-2xl p-3.5 border transition-all duration-200 min-h-[520px] ${theme.bg} ${theme.border} ${
        isDragOver
          ? 'border-blue-500 ring-2 ring-blue-400/40 bg-blue-50/30 dark:bg-blue-950/20'
          : ''
      }`}
    >
      <div className="flex items-center justify-between pb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${theme.dot}`} />
          <h2 className="font-extrabold text-slate-800 dark:text-white text-sm tracking-tight">
            {theme.label || column.title}
          </h2>
          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${theme.badge}`}>
            {tasks.length}
          </span>
        </div>

        {isManager && (
          <button
            onClick={openCreateModal}
            className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title={`Add task to ${column.title}`}
          >
            <Plus className="w-4 h-4 stroke-[2.2]" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-0.5 mt-1">
        {tasks.length > 0 ? (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        ) : (
          <div
            onClick={isManager ? openCreateModal : undefined}
            className={`h-44 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center p-4 text-slate-400 dark:text-slate-600 transition-colors ${
              isManager ? 'hover:border-blue-400 dark:hover:border-blue-600 cursor-pointer group' : ''
            }`}
          >
            {isManager && (
              <div className="w-8 h-8 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 mb-2 transition-colors">
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </div>
            )}
            <span className="text-xs font-semibold">No tasks in {theme.label || column.title}</span>
            <p className="text-[11px] mt-0.5 text-slate-400">
              {isManager ? 'Click to assign or drag task here' : 'Drag assigned tasks here to update status'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
