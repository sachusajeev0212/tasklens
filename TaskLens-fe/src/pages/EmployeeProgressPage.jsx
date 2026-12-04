import React from 'react';
import { Calendar, CheckCircle2, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, isOverdue, priorityConfig } from '../utils/helpers';

const EmployeeProgressPage = () => {
  const { tasks, stats, updateTask, openDetailsModal } = useTasks();
  const { user } = useAuth();

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
  const completedSubtasks = tasks.reduce(
    (acc, t) => acc + (t.subtasks?.filter((s) => s.completed).length || 0),
    0
  );
  const subtaskRate =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const sortedByDeadline = [...tasks].sort((a, b) =>
    (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">My Progress & Deadlines</h2>
          <p className="text-xs text-emerald-100 mt-1">
            Personal productivity summary for {user?.name} ({user?.designation || user?.department})
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-3xl font-black text-emerald-300">{stats.completionRate}%</div>
            <div className="text-xs text-emerald-100">Task Completion</div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-amber-300">{subtaskRate}%</div>
            <div className="text-xs text-emerald-100">Subtask Progress</div>
          </div>
        </div>
      </div>

      {/* Progress Breakdown Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 font-semibold">Pending (To Do)</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {stats.todoTasks}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 font-semibold">In Progress</div>
          <div className="text-2xl font-black text-amber-600 mt-1">{stats.inProgressTasks}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 font-semibold">Completed</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{stats.completedTasks}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 font-semibold">Overdue</div>
          <div className="text-2xl font-black text-rose-600 mt-1">{stats.overdueTasks}</div>
        </div>
      </div>

      {/* Chronological Deadline Checklist */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-500" />
          <span>Assigned Deadlines Timeline</span>
        </h3>

        <div className="space-y-3">
          {sortedByDeadline.length > 0 ? (
            sortedByDeadline.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status);
              const isCompleted = task.status === 'Completed';
              const pStyle = priorityConfig[task.priority] || priorityConfig.Medium;

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    overdue
                      ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                      : isCompleted
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-1 cursor-pointer" onClick={() => openDetailsModal(task)}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${pStyle.badge}`}>
                        {task.priority}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">{task.category}</span>
                      {overdue ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Overdue · {formatDate(task.dueDate)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Clock className="w-3.5 h-3.5" />
                          Due {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                    <h4
                      className={`text-sm font-bold ${
                        isCompleted ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isCompleted && task.status === 'To Do' && (
                      <button
                        onClick={() => updateTask(task.id, { status: 'In Progress' })}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Start</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {!isCompleted ? (
                      <button
                        onClick={() =>
                          updateTask(task.id, {
                            status: 'Completed',
                            resolvedAt: new Date().toISOString()
                          })
                        }
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Completed</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 px-3 py-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-xs text-slate-400 italic">No assigned tasks yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeProgressPage;
