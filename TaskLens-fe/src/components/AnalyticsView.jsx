import React from 'react';
import {
  TrendingUp,
  Layers,
  Award,
  Users,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import DefaultAvatar from './DefaultAvatar';

const AnalyticsView = () => {
  const { allTasks, categories, stats, members } = useTasks();

  const total = allTasks.length || 1;

  const priorities = ['Urgent', 'High', 'Medium', 'Low'];
  const priorityColors = {
    Urgent: '#ef4444',
    High: '#f97316',
    Medium: '#f59e0b',
    Low: '#94a3b8'
  };

  const priorityCounts = priorities.map((p) => {
    const count = allTasks.filter((t) => t.priority === p).length;
    return {
      name: p,
      count,
      percent: Math.round((count / total) * 100),
      color: priorityColors[p]
    };
  });

  const categoryCounts = categories.map((c) => {
    const count = allTasks.filter((t) => t.category === c.name).length;
    return {
      name: c.name,
      count,
      percent: Math.round((count / total) * 100),
      color: c.color
    };
  });

  const employeeList = members.filter((m) => m.role === 'employee');

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-indigo-800/40">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Team Productivity & Sprint Insights</h2>
            <p className="text-xs text-indigo-200/80 mt-0.5">
              Real-time employee completion velocity, workload distribution, and deadline monitoring.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-3xl font-black text-emerald-400">{stats.completionRate}%</div>
            <div className="text-xs text-slate-400">Team Completion</div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-rose-400">{stats.overdueTasks}</div>
            <div className="text-xs text-slate-400">Overdue Items</div>
          </div>
        </div>
      </div>

      {/* Employee Productivity Leaderboard */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Employee Productivity Breakdown
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {employeeList.length} active team member{employeeList.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {employeeList.map((member) => (
            <div
              key={member.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <DefaultAvatar name={member.name} size="md" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {member.designation || member.department}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                  {member.stats.completionRate}%
                </span>
              </div>

              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${member.stats.completionRate}%` }}
                />
              </div>

              <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-bold">
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-slate-900 dark:text-white">{member.stats.total}</div>
                  <div className="text-slate-400">Assigned</div>
                </div>
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-amber-600">{member.stats.inProgress}</div>
                  <div className="text-slate-400">Active</div>
                </div>
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-emerald-600 flex items-center justify-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {member.stats.completed}
                  </div>
                  <div className="text-slate-400">Done</div>
                </div>
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-rose-600 flex items-center justify-center gap-0.5">
                    {member.stats.overdue > 0 && <AlertTriangle className="w-2.5 h-2.5" />}
                    {member.stats.overdue}
                  </div>
                  <div className="text-slate-400">Overdue</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Workload by Department / Category
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {allTasks.length} total tasks
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {categoryCounts.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-slate-700 dark:text-slate-300">{cat.name}</span>
                  </div>
                  <div className="text-slate-900 dark:text-white">
                    <span>{cat.count} tasks</span>
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">
                      ({cat.percent}%)
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${cat.percent}%`,
                      backgroundColor: cat.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Task Priority Distribution
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">Risk Assessment</span>
          </div>

          <div className="mt-4 space-y-3.5">
            {priorityCounts.map((p) => (
              <div key={p.name}>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-slate-700 dark:text-slate-300">{p.name} Priority</span>
                  </div>
                  <div className="text-slate-900 dark:text-white">
                    <span>{p.count} tasks</span>
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">
                      ({p.percent}%)
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${p.percent}%`,
                      backgroundColor: p.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
