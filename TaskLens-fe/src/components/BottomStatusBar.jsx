import React from 'react';
import {
  Smile,
  Calendar,
  AlertCircle,
  Star,
  CheckCircle2
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const BottomStatusBar = () => {
  const { stats, tasks, selectedSprint, apiConnected } = useTasks();

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
  const completedSubtasks = tasks.reduce(
    (acc, t) => acc + (t.subtasks?.filter((s) => s.completed).length || 0),
    0
  );

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 dark:border-slate-700/80 shadow-xs grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-center">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/60 shrink-0">
          <Smile className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
            Completion Rate
          </span>
          <div className="text-sm font-black text-slate-800 dark:text-white leading-tight mt-0.5">
            {stats.completionRate}%
          </div>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            {stats.completedTasks} of {stats.totalTasks} done
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/60 shrink-0">
          <Calendar className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
            Active Cycle
          </span>
          <div className="text-sm font-black text-slate-800 dark:text-white leading-tight mt-0.5">
            {selectedSprint === 'All Sprints' ? 'All Sprints' : selectedSprint}
          </div>
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {todayFormatted}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
            stats.overdueTasks > 0
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/60'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
          }`}
        >
          <AlertCircle className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
            Overdue Tasks
          </span>
          <div className="text-sm font-black text-slate-800 dark:text-white leading-tight mt-0.5">
            {stats.overdueTasks}
          </div>
          <span
            className={`text-[10px] font-bold ${
              stats.overdueTasks > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
            }`}
          >
            {stats.overdueTasks > 0 ? 'Needs Attention' : 'Zero Overdue'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-100 dark:border-amber-900/60 shrink-0">
          <Star className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
            Subtasks Velocity
          </span>
          <div className="text-sm font-black text-slate-800 dark:text-white leading-tight mt-0.5">
            {completedSubtasks} / {totalSubtasks}
          </div>
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
            {totalSubtasks > 0 ? `${Math.round((completedSubtasks / totalSubtasks) * 100)}% Done` : '0%'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
            apiConnected
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/60'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/60'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block leading-tight">
            Database Mode
          </span>
          <div className="text-xs font-black text-slate-800 dark:text-white leading-tight mt-0.5">
            {apiConnected ? 'MongoDB Atlas Live' : 'Local Storage Fallback'}
          </div>
          <span
            className={`text-[10px] font-bold flex items-center gap-1 ${
              apiConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                apiConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span>{apiConnected ? 'Synced with Express API' : 'Persisted in Browser'}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default BottomStatusBar;
