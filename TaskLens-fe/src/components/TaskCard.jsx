import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckSquare,
  ArrowRight,
  RotateCcw,
  Eye
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTasks } from '../context/TaskContext';
import { formatDate, isOverdue, priorityConfig, fireCelebration } from '../utils/helpers';
import DefaultAvatar from './DefaultAvatar';

const TaskCard = ({ task }) => {
  const {
    openEditModal,
    openDetailsModal,
    confirmDeleteTask,
    updateTask,
    moveTaskStatus,
    categories
  } = useTasks();

  const isCompleted = task.status === 'Completed';
  const priorityStyle = priorityConfig[task.priority] || priorityConfig.Medium;
  const overdue = isOverdue(task.dueDate, task.status);

  // Subtask progress
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(s => s.completed).length || 0;
  const subtaskPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Category styling
  const categoryObj = categories.find(c => c.name === task.category);
  const categoryBadge = categoryObj?.badge || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', String(task.id));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Mark task as resolved directly from card button
  const handleResolve = async () => {
    try {
      const updatedSubtasks = task.subtasks?.map(s => ({ ...s, completed: true })) || [];
      await updateTask(task.id, {
        status: 'Completed',
        subtasks: updatedSubtasks,
        resolvedAt: new Date().toISOString()
      });
      fireCelebration();
      toast.success(`Task "${task.title}" marked as Resolved!`);
    } catch (e) {
      toast.error('Failed to resolve task');
    }
  };

  // Reopen task
  const handleReopen = async () => {
    try {
      await updateTask(task.id, {
        status: 'In Progress'
      });
      toast.info(`Task "${task.title}" reopened to In Progress.`);
    } catch (e) {
      toast.error('Failed to reopen task');
    }
  };

  // Next status transition helper
  const getNextStatus = () => {
    if (task.status === 'To Do') return { status: 'In Progress', label: 'Start' };
    if (task.status === 'In Progress') return { status: 'In Review', label: 'Review' };
    if (task.status === 'In Review') return { status: 'Completed', label: 'Resolve' };
    return null;
  };

  const nextStep = getNextStatus();
  const assigneeName = typeof task.assignee === 'object' ? (task.assignee?.name || 'Unassigned') : (task.assignee || 'Unassigned');

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={`bg-white dark:bg-slate-800 rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all duration-200 group cursor-grab active:cursor-grabbing hover:-translate-y-0.5 select-none ${
        isCompleted
          ? 'border-emerald-200/90 dark:border-emerald-800/60 bg-emerald-50/20 dark:bg-emerald-950/10'
          : 'border-slate-200/80 dark:border-slate-700/80'
      }`}
    >
      {/* Top Header: Category, Priority, and Edit/Delete Actions */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${categoryBadge}`}>
          {task.category}
        </span>

        <div className="flex items-center gap-1.5">
          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border flex items-center gap-1 ${priorityStyle.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
            <span>{task.priority}</span>
          </span>

          {/* Edit, Details & Delete Action Icons */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openDetailsModal(task);
              }}
              className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="View Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(task);
              }}
              className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Edit Task"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                confirmDeleteTask(task);
              }}
              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Task Title */}
      <h3
        onClick={() => openDetailsModal(task)}
        className={`font-bold text-sm leading-snug line-clamp-2 cursor-pointer transition-colors ${
          isCompleted
            ? 'text-slate-400 dark:text-slate-500 line-through'
            : 'text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400'
        }`}
      >
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Subtasks Progress Bar */}
      {totalSubtasks > 0 && (
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
              <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
              <span>Subtasks</span>
            </span>
            <span className="text-slate-700 dark:text-slate-300">
              {completedSubtasks}/{totalSubtasks} ({subtaskPercent}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                subtaskPercent === 100
                  ? 'bg-emerald-500'
                  : 'bg-blue-600'
              }`}
              style={{ width: `${subtaskPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Meta Row: Due Date & Assignee Default Avatar */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
        {/* Due Date Indicator */}
        <div className="flex items-center gap-1.5">
          {overdue ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-900 animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              <span>{formatDate(task.dueDate)}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatDate(task.dueDate)}</span>
            </span>
          )}
        </div>

        {/* Assignee Default Avatar (No external images) */}
        <div className="flex items-center gap-1.5" title={assigneeName}>
          <DefaultAvatar name={assigneeName} size="xs" />
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate max-w-[90px]">
            {assigneeName}
          </span>
        </div>
      </div>

      {/* Action Buttons: Mark as Resolved / Reopen & Next Stage */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-2">
        {isCompleted ? (
          <div className="flex items-center justify-between w-full">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Resolved</span>
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleReopen();
              }}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Reopen task back to In Progress"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reopen</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 w-full">
            {/* Primary "Mark as Resolved" Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleResolve();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              title="Click to resolve this task"
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Mark Resolved</span>
            </button>

            {/* Step to Next Status Button (e.g. Start / Review) */}
            {nextStep && nextStep.status !== 'Completed' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  moveTaskStatus(task.id, nextStep.status);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                title={`Advance task to ${nextStep.status}`}
              >
                <span>{nextStep.label}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
