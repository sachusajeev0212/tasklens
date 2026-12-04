import React from 'react';
import {
  X,
  Calendar,
  CheckSquare,
  Clock,
  Edit2,
  Trash2,
  AlertTriangle,
  User,
  Tag,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTasks } from '../context/TaskContext';
import { formatDate, isOverdue, priorityConfig, fireCelebration } from '../utils/helpers';
import DefaultAvatar from './DefaultAvatar';

const TaskDetailsModal = () => {
  const {
    selectedTaskDetails,
    setSelectedTaskDetails,
    toggleSubtask,
    openEditModal,
    confirmDeleteTask,
    updateTask,
    categories
  } = useTasks();

  if (!selectedTaskDetails) return null;

  const task = selectedTaskDetails;
  const isCompleted = task.status === 'Completed';
  const priorityStyle = priorityConfig[task.priority] || priorityConfig.Medium;
  const overdue = isOverdue(task.dueDate, task.status);

  const categoryObj = categories.find(c => c.name === task.category);
  const categoryBadge = categoryObj?.badge || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  const totalSub = task.subtasks?.length || 0;
  const doneSub = task.subtasks?.filter(s => s.completed).length || 0;
  const subPercent = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;
  const assigneeName = typeof task.assignee === 'object' ? (task.assignee?.name || 'Unassigned') : (task.assignee || 'Unassigned');

  const handleResolve = async () => {
    try {
      const updatedSubtasks = task.subtasks?.map(s => ({ ...s, completed: true })) || [];
      await updateTask(task.id, {
        status: 'Completed',
        subtasks: updatedSubtasks,
        resolvedAt: new Date().toISOString()
      });
      setSelectedTaskDetails(prev => ({
        ...prev,
        status: 'Completed',
        subtasks: updatedSubtasks
      }));
      fireCelebration();
      toast.success(`Task "${task.title}" resolved!`);
    } catch (e) {
      toast.error('Failed to resolve task');
    }
  };

  const handleReopen = async () => {
    try {
      await updateTask(task.id, {
        status: 'In Progress'
      });
      setSelectedTaskDetails(prev => ({
        ...prev,
        status: 'In Progress'
      }));
      toast.info(`Task reopened to In Progress.`);
    } catch (e) {
      toast.error('Failed to reopen task');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-700 animate-scale-in max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${categoryBadge}`}>
                {task.category}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${priorityStyle.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
                <span>{task.priority} Priority</span>
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600'
              }`}>
                {isCompleted ? 'Resolved' : task.status}
              </span>
            </div>

            <h2 className={`text-base sm:text-lg font-bold leading-snug ${
              isCompleted
                ? 'text-slate-400 dark:text-slate-500 line-through'
                : 'text-slate-900 dark:text-white'
            }`}>
              {task.title}
            </h2>
          </div>

          <button
            onClick={() => setSelectedTaskDetails(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Description */}
          {task.description && (
            <div>
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Description
              </h4>
              <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-700/60">
                {task.description}
              </p>
            </div>
          )}

          {/* Subtasks with interactive checkboxes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
                <span>Subtasks Checklist ({doneSub}/{totalSub})</span>
              </h4>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                {subPercent}%
              </span>
            </div>

            {/* Progress bar */}
            {totalSub > 0 && (
              <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mb-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${subPercent}%` }}
                />
              </div>
            )}

            {/* Subtask Checkboxes */}
            {totalSub > 0 ? (
              <div className="space-y-2">
                {task.subtasks.map((s) => (
                  <label
                    key={s.id}
                    onClick={() => toggleSubtask(task.id, s.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      s.completed
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-slate-500 dark:text-slate-400'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={s.completed}
                      readOnly
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className={`text-xs ${s.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'font-medium'}`}>
                      {s.title}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs italic">No subtasks added for this item.</p>
            )}
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            <div>
              <span className="text-slate-400 block mb-0.5">Due Date</span>
              {overdue ? (
                <span className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{formatDate(task.dueDate)} (Overdue)</span>
                </span>
              ) : (
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formatDate(task.dueDate)}</span>
                </span>
              )}
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Assignee</span>
              <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                <DefaultAvatar name={assigneeName} size="xs" />
                <span>{assigneeName}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="pt-2">
              <span className="text-slate-400 block mb-1">Tags</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {task.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions with Mark as Resolved Button */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0 gap-2 flex-wrap">
          <button
            onClick={() => {
              setSelectedTaskDetails(null);
              confirmDeleteTask(task);
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 px-3 py-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Quick Resolve / Reopen button in details modal */}
            {isCompleted ? (
              <button
                onClick={handleReopen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reopen Task</span>
              </button>
            ) : (
              <button
                onClick={handleResolve}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Mark as Resolved</span>
              </button>
            )}

            <button
              onClick={() => {
                setSelectedTaskDetails(null);
                openEditModal(task);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Task</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal;
