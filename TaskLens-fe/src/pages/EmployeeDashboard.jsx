import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, CheckCircle2, TrendingUp } from 'lucide-react';
import StatsOverview from '../components/StatsOverview';
import FilterBar from '../components/FilterBar';
import KanbanBoard from '../components/KanbanBoard';
import TaskListView from '../components/TaskListView';
import BottomStatusBar from '../components/BottomStatusBar';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, isOverdue } from '../utils/helpers';

const EmployeeDashboard = () => {
  const { viewMode, loading, tasks, stats, openDetailsModal } = useTasks();
  const { user } = useAuth();

  const urgentDeadlines = [...tasks]
    .filter((t) => t.status !== 'Completed')
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'))
    .slice(0, 3);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Personalized Employee Header */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/15 px-2.5 py-1 rounded-full">
            Personal Employee Workspace · {user?.department || 'Team Member'}
          </span>
          <h2 className="text-lg sm:text-xl font-black mt-2">
            Hi, {user?.name} — You have {stats.totalTasks - stats.completedTasks} active task
            {stats.totalTasks - stats.completedTasks === 1 ? '' : 's'}
          </h2>
          <p className="text-xs text-emerald-100 mt-0.5">
            Track your deadlines, drag cards or click buttons to update status, and complete subtasks.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-xl font-black text-white">{stats.completionRate}%</div>
            <div className="text-[10px] text-emerald-100 font-semibold">My Completion</div>
          </div>
          <Link
            to="/employee/progress"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition-colors"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Progress & Deadlines</span>
          </Link>
        </div>
      </div>

      {/* Upcoming Deadlines Strip */}
      {urgentDeadlines.length > 0 && (
        <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span>Upcoming & Overdue Deadlines</span>
            </h3>
            <Link
              to="/employee/progress"
              className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View full timeline
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {urgentDeadlines.map((t) => {
              const overdue = isOverdue(t.dueDate, t.status);
              return (
                <div
                  key={t.id}
                  onClick={() => openDetailsModal(t)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all hover:shadow-sm ${
                    overdue
                      ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {t.status === 'To Do' ? 'Pending' : t.status}
                    </span>
                    {overdue ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="w-3 h-3" />
                        Overdue · {formatDate(t.dueDate)}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-500">
                        Due {formatDate(t.dueDate)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                    {t.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <StatsOverview />
      <FilterBar />

      {loading ? (
        <div className="h-72 flex flex-col items-center justify-center text-slate-400">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
          <span className="text-xs font-semibold">Loading your assigned tasks...</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 border border-slate-200 dark:border-slate-700 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            No tasks assigned to you yet
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            When your manager assigns tasks to {user?.name}, they will appear here.
          </p>
        </div>
      ) : (
        <div className="min-h-[480px]">
          {viewMode === 'list' ? <TaskListView /> : <KanbanBoard />}
        </div>
      )}

      <BottomStatusBar />
    </div>
  );
};

export default EmployeeDashboard;
