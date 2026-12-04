import React, { useState } from 'react';
import {
  X,
  Calendar,
  CheckSquare,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  MessageSquare,
  Send
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, isOverdue, priorityConfig } from '../utils/helpers';
import DefaultAvatar from './DefaultAvatar';

const TaskDetailsModal = () => {
  const {
    selectedTaskDetails,
    setSelectedTaskDetails,
    toggleSubtask,
    openEditModal,
    confirmDeleteTask,
    updateTask,
    addComment,
    categories
  } = useTasks();
  const { isManager } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  if (!selectedTaskDetails) return null;

  const task = selectedTaskDetails;
  const isCompleted = task.status === 'Completed';
  const priorityStyle = priorityConfig[task.priority] || priorityConfig.Medium;
  const overdue = isOverdue(task.dueDate, task.status);

  const categoryObj = categories.find((c) => c.name === task.category);
  const categoryBadge =
    categoryObj?.badge || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  const totalSub = task.subtasks?.length || 0;
  const doneSub = task.subtasks?.filter((s) => s.completed).length || 0;
  const subPercent = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;
  const assigneeName =
    typeof task.assignee === 'object'
      ? task.assignee?.name || 'Unassigned'
      : task.assignee || 'Unassigned';

  const handleStatusChange = async (newStatus) => {
    const updates = {
      status: newStatus,
      ...(newStatus === 'Completed' ? { resolvedAt: new Date().toISOString() } : {})
    };
    await updateTask(task.id, updates);
    setSelectedTaskDetails((prev) => ({ ...prev, ...updates }));
  };

  const handleResolve = async () => {
    const updatedSubtasks = task.subtasks?.map((s) => ({ ...s, completed: true })) || [];
    const updates = {
      status: 'Completed',
      subtasks: updatedSubtasks,
      resolvedAt: new Date().toISOString()
    };
    await updateTask(task.id, updates);
    setSelectedTaskDetails((prev) => ({ ...prev, ...updates }));
  };

  const handleReopen = async () => {
    await updateTask(task.id, { status: 'In Progress' });
    setSelectedTaskDetails((prev) => ({ ...prev, status: 'In Progress' }));
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      await addComment(task.id, commentText.trim());
      setCommentText('');
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 dark:border-slate-700 animate-scale-in max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${categoryBadge}`}>
                {task.category}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${priorityStyle.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
                <span>{task.priority} Priority</span>
              </span>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer outline-none"
              >
                <option value="To Do">Pending (To Do)</option>
                <option value="In Progress">In Progress</option>
                <option value="In Review">In Review</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <h2
              className={`text-base sm:text-lg font-bold leading-snug ${
                isCompleted
                  ? 'text-slate-400 dark:text-slate-500 line-through'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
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

        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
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

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
                <span>
                  Subtasks Checklist ({doneSub}/{totalSub})
                </span>
              </h4>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                {subPercent}%
              </span>
            </div>

            {totalSub > 0 && (
              <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mb-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${subPercent}%` }}
                />
              </div>
            )}

            {totalSub > 0 ? (
              <div className="space-y-2">
                {task.subtasks.map((s) => (
                  <label
                    key={s.id}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      s.completed
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-slate-500 dark:text-slate-400'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(s.completed)}
                      onChange={() => toggleSubtask(task.id, s.id)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />
                    <span
                      className={`text-xs ${
                        s.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'font-medium'
                      }`}
                    >
                      {s.title}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs italic">No subtasks added for this item.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            <div>
              <span className="text-slate-400 block mb-0.5">Deadline</span>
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

          {task.tags && task.tags.length > 0 && (
            <div>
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

          {/* Team Progress Comments */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
              <span>Team Updates & Comments ({task.comments?.length || 0})</span>
            </h4>

            <div className="space-y-2 max-h-36 overflow-y-auto mb-2.5">
              {task.comments && task.comments.length > 0 ? (
                task.comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/60"
                  >
                    <div className="flex items-center justify-between text-[10px] mb-0.5">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {c.authorName}{' '}
                        <span className="uppercase text-blue-600 dark:text-blue-400">
                          ({c.authorRole})
                        </span>
                      </span>
                      <span className="text-slate-400">
                        {c.createdAt ? formatDate(c.createdAt) : 'Just now'}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-xs">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-slate-400 italic">No updates posted yet.</p>
              )}
            </div>

            <form onSubmit={handlePostComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Post a progress update or blocker..."
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={postingComment || !commentText.trim()}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0 gap-2 flex-wrap">
          {isManager ? (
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
          ) : (
            <span className="text-[11px] font-semibold text-slate-400">
              Update status or check off subtasks above
            </span>
          )}

          <div className="flex items-center gap-2">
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
                <span>Mark Completed</span>
              </button>
            )}

            {isManager && (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal;
