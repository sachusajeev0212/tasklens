import React, { useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Edit2,
  Trash2,
  Eye,
  ArrowUpDown,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Plus
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTasks } from '../context/TaskContext';
import { formatDate, isOverdue, priorityConfig, fireCelebration } from '../utils/helpers';
import DefaultAvatar from './DefaultAvatar';

const TaskListView = () => {
  const {
    filteredTasks,
    categories,
    openEditModal,
    openDetailsModal,
    confirmDeleteTask,
    updateTask,
    openCreateModal
  } = useTasks();

  const [sortField, setSortField] = useState('dueDate');
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleResolveTask = async (task) => {
    try {
      const updatedSubtasks = task.subtasks?.map(s => ({ ...s, completed: true })) || [];
      await updateTask(task.id, {
        status: 'Completed',
        subtasks: updatedSubtasks,
        resolvedAt: new Date().toISOString()
      });
      fireCelebration();
      toast.success(`Task "${task.title}" resolved!`);
    } catch (e) {
      toast.error('Failed to resolve task');
    }
  };

  const handleReopenTask = async (task) => {
    try {
      await updateTask(task.id, {
        status: 'In Progress'
      });
      toast.info(`Task reopened to In Progress.`);
    } catch (e) {
      toast.error('Failed to reopen task');
    }
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let aVal = a[sortField] || '';
    let bVal = b[sortField] || '';
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();

    if (aVal < bVal) return sortAsc ? -1 : 1;
    if (aVal > bVal) return sortAsc ? 1 : -1;
    return 0;
  });

  return (
    <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden animate-fade-in transition-colors">
      {/* Table Header Bar */}
      <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            Sprint Task List
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            Showing {sortedTasks.length} task{sortedTasks.length === 1 ? '' : 's'} matching current criteria
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Task</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
              <th className="py-3 px-4 cursor-pointer select-none" onClick={() => handleSort('title')}>
                <div className="flex items-center gap-1.5">
                  <span>Task Title</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer select-none" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1.5">
                  <span>Category</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer select-none" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1.5">
                  <span>Status</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer select-none" onClick={() => handleSort('priority')}>
                <div className="flex items-center gap-1.5">
                  <span>Priority</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer select-none" onClick={() => handleSort('dueDate')}>
                <div className="flex items-center gap-1.5">
                  <span>Due Date</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3 px-4">Subtasks</th>
              <th className="py-3 px-4">Assignee</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedTasks.length > 0 ? (
              sortedTasks.map((task) => {
                const isCompleted = task.status === 'Completed';
                const overdue = isOverdue(task.dueDate, task.status);
                const priorityStyle = priorityConfig[task.priority] || priorityConfig.Medium;

                const categoryObj = categories.find(c => c.name === task.category);
                const categoryBadge = categoryObj?.badge || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200';

                const totalSub = task.subtasks?.length || 0;
                const completedSub = task.subtasks?.filter(s => s.completed).length || 0;
                const assigneeName = typeof task.assignee === 'object' ? (task.assignee?.name || 'Unassigned') : (task.assignee || 'Unassigned');

                return (
                  <tr
                    key={task.id}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                      isCompleted ? 'bg-emerald-50/15 dark:bg-emerald-950/10' : ''
                    }`}
                  >
                    {/* Title */}
                    <td className="py-3.5 px-4 font-semibold">
                      <div className="max-w-xs">
                        <div
                          onClick={() => openDetailsModal(task)}
                          className={`cursor-pointer line-clamp-1 font-bold ${
                            isCompleted
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400'
                          }`}
                        >
                          {task.title}
                        </div>
                        {task.description && (
                          <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 font-normal">
                            {task.description}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${categoryBadge}`}>
                        {task.category}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          task.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : task.status === 'In Progress'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                            : task.status === 'In Review'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border flex items-center gap-1 w-fit ${priorityStyle.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
                        <span>{task.priority}</span>
                      </span>
                    </td>

                    {/* Due Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {overdue ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-900">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{formatDate(task.dueDate)}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{formatDate(task.dueDate)}</span>
                        </span>
                      )}
                    </td>

                    {/* Subtasks */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {totalSub > 0 ? (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {completedSub}/{totalSub}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Assignee Default Avatar */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5" title={assigneeName}>
                        <DefaultAvatar name={assigneeName} size="xs" />
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          {assigneeName}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Quick Resolve Button */}
                        {isCompleted ? (
                          <button
                            onClick={() => handleReopenTask(task)}
                            className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                            title="Reopen task"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reopen</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleResolveTask(task)}
                            className="flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 px-2.5 py-1 rounded-lg shadow-xs transition-all cursor-pointer"
                            title="Mark this task as Resolved"
                          >
                            <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                            <span>Resolve</span>
                          </button>
                        )}

                        {/* View Details */}
                        <button
                          onClick={() => openDetailsModal(task)}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => openEditModal(task)}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                          title="Edit Task"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => confirmDeleteTask(task)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="py-14 text-center text-slate-400">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
                    <CheckSquare className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    No tasks yet
                  </div>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Your sprint board is currently empty. Click "New Task" above or below to start planning your sprint.
                  </p>
                  <button
                    onClick={openCreateModal}
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Create Your First Task</span>
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskListView;
