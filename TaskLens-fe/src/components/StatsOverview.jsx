import React from 'react';
import {
  FileText,
  CheckCircle2,
  Clock,
  Users,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const StatsOverview = () => {
  const { stats, setSelectedStatus, selectedStatus } = useTasks();

  const cards = [
    {
      id: 'All',
      title: 'Total Tasks Today',
      value: stats.totalTasks.toLocaleString(),
      subtext: '12.5% from last sprint',
      trendUp: true,
      icon: FileText,
      gradient: 'from-[#1e60f2] to-[#3a8bfd]',
      shadow: 'shadow-blue-500/20'
    },
    {
      id: 'Completed',
      title: 'Served / Resolved',
      value: stats.completedTasks.toLocaleString(),
      subtext: `${stats.completionRate}% completion rate`,
      trendUp: true,
      icon: CheckCircle2,
      gradient: 'from-[#05b066] to-[#10c078]',
      shadow: 'shadow-emerald-500/20'
    },
    {
      id: 'In Progress',
      title: 'In Progress Tasks',
      value: `${stats.inProgressTasks} active`,
      subtext: '5.6% cycle time',
      trendUp: false,
      icon: Clock,
      gradient: 'from-[#f59e0b] to-[#ea580c]',
      shadow: 'shadow-amber-500/20'
    },
    {
      id: 'ProgressRate',
      title: 'Sprint Velocity',
      value: `${stats.completionRate}%`,
      subtext: `${stats.completedTasks} / ${stats.totalTasks} delivered`,
      trendUp: true,
      icon: Users,
      gradient: 'from-[#8b5cf6] to-[#6366f1]',
      shadow: 'shadow-purple-500/20'
    },
    {
      id: 'Overdue',
      title: 'High Priority / Overdue',
      value: stats.overdueTasks.toString(),
      subtext: stats.overdueTasks > 0 ? 'Requires attention' : 'Zero overdue items',
      trendUp: stats.overdueTasks === 0,
      icon: AlertTriangle,
      gradient: 'from-[#06b6d4] to-[#0ea5e9]',
      shadow: 'shadow-cyan-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedStatus === card.id;

        return (
          <div
            key={card.title}
            onClick={() => {
              if (card.id !== 'ProgressRate') {
                setSelectedStatus(card.id === selectedStatus ? 'All' : card.id);
              }
            }}
            className={`relative overflow-hidden rounded-2xl p-4 sm:p-4.5 bg-gradient-to-r ${card.gradient} text-white shadow-lg ${card.shadow} transition-all duration-200 cursor-pointer select-none hover:-translate-y-1 hover:shadow-xl ${
              isSelected ? 'ring-3 ring-white/90 scale-[1.02]' : ''
            }`}
          >
            {/* Top row: Title and Frosted Icon */}
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-white/90 leading-tight">
                {card.title}
              </span>
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20">
                <Icon className="w-4 h-4 text-white stroke-[2.2]" />
              </div>
            </div>

            {/* Middle: Big bold value */}
            <div className="mt-2.5">
              <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {card.value}
              </div>
            </div>

            {/* Bottom: Trend indicator */}
            <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-white/90">
              {card.trendUp ? (
                <span className="inline-flex items-center gap-0.5 text-white font-bold">
                  ▲
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-white/90 font-bold">
                  ▼
                </span>
              )}
              <span className="truncate">{card.subtext}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsOverview;
