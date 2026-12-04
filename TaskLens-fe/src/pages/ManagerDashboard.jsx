import React from 'react';
import { Link } from 'react-router-dom';
import { Users, BarChart3, Plus } from 'lucide-react';
import StatsOverview from '../components/StatsOverview';
import FilterBar from '../components/FilterBar';
import KanbanBoard from '../components/KanbanBoard';
import TaskListView from '../components/TaskListView';
import BottomStatusBar from '../components/BottomStatusBar';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';

const ManagerDashboard = () => {
  const { viewMode, loading, members, openCreateModal } = useTasks();
  const { user } = useAuth();

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Manager Hero Strip */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#2563eb] rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/15 px-2.5 py-1 rounded-full">
            Manager Control Center
          </span>
          <h2 className="text-lg sm:text-xl font-black mt-2">
            Welcome back, {user?.name}
          </h2>
          <p className="text-xs text-blue-100 mt-0.5">
            Organize sprint deliverables across {members.length} team members and monitor task progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/manager/team"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Team ({members.length})</span>
          </Link>
          <Link
            to="/manager/analytics"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Productivity</span>
          </Link>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Assign Task</span>
          </button>
        </div>
      </div>

      <StatsOverview />
      <FilterBar />

      {loading ? (
        <div className="h-72 flex flex-col items-center justify-center text-slate-400">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
          <span className="text-xs font-semibold">Loading team tasks...</span>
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

export default ManagerDashboard;
