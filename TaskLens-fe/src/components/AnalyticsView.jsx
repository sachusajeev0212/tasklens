import React from 'react';
import {
  PieChart,
  BarChart,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Award
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const AnalyticsView = () => {
  const { tasks, categories, stats } = useTasks();

  const total = tasks.length || 1;

  // Breakdown by priority
  const priorities = ['Urgent', 'High', 'Medium', 'Low'];
  const priorityColors = {
    Urgent: '#ef4444',
    High: '#f97316',
    Medium: '#f59e0b',
    Low: '#94a3b8'
  };

  const priorityCounts = priorities.map((p) => ({
    name: p,
    count: tasks.filter(t => t.priority === p).length,
    percent: Math.round((tasks.filter(t => t.priority === p).length / total) * 100),
    color: priorityColors[p]
  }));

  // Breakdown by category
  const categoryCounts = categories.map((c) => ({
    name: c.name,
    count: tasks.filter(t => t.category === c.name).length,
    percent: Math.round((tasks.filter(t => t.category === c.name).length / total) * 100),
    color: c.color
  }));

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      {/* Top Banner KPI Summary */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-indigo-800/40">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Sprint Health & Productivity Insights</h2>
            <p className="text-xs text-indigo-200/80 mt-0.5">
              Real-time workload distribution, completion velocity, and bottleneck alerts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-3xl font-black text-indigo-400">{stats.completionRate}%</div>
            <div className="text-xs text-slate-400">Completion Velocity</div>
          </div>
        </div>
      </div>

      {/* Grid of Visual Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Workload Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Workload by Department / Category
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {tasks.length} total tasks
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
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">({cat.percent}%)</span>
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

        {/* Priority Breakdown */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Task Priority Distribution
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              Risk Assessment
            </span>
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
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">({p.percent}%)</span>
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
