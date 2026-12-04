import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Tags,
  Bell,
  X,
  Layers,
  CheckCircle2,
  ListTodo,
  LogOut,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const {
    setIsCategoryModalOpen,
    setIsNotificationsDrawerOpen,
    unreadCount,
    selectedSprint,
    setSelectedSprint,
    apiConnected
  } = useTasks();
  const { user, isManager, logout } = useAuth();

  const managerLinks = [
    { to: '/manager', label: 'Manager Dashboard', icon: LayoutDashboard, end: true },
    { to: '/manager/team', label: 'Team Members', icon: Users },
    { to: '/manager/analytics', label: 'Team Analytics', icon: BarChart3 }
  ];

  const employeeLinks = [
    { to: '/employee', label: 'My Workspace', icon: ListTodo, end: true },
    { to: '/employee/progress', label: 'My Progress', icon: CheckCircle2 }
  ];

  const routeLinks = isManager ? managerLinks : employeeLinks;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#0a162e] text-slate-300 flex flex-col justify-between border-r border-slate-800/80 transition-transform duration-300 ease-in-out shrink-0 select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <Layers className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="font-black text-white text-lg tracking-tight leading-none">
                  TeamTask
                </h1>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide">
                  TaskLens MERN Suite
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2">
            {isManager ? (
              <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            ) : (
              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white truncate">{user?.name}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                {isManager ? 'Manager Portal' : 'Employee Portal'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-2 space-y-1 scrollbar-none">
          <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Navigation
          </div>

          {routeLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
              </NavLink>
            );
          })}

          <div className="px-3 pt-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Workspace Tools
          </div>

          {isManager && (
            <button
              onClick={() => {
                setIsCategoryModalOpen(true);
                if (window.innerWidth < 1024) onClose();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Tags className="w-4 h-4 text-slate-400" />
                <span>Categories</span>
              </div>
            </button>
          )}

          <button
            onClick={() => {
              setIsNotificationsDrawerOpen(true);
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-slate-400" />
              <span>Notifications</span>
            </div>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setSelectedSprint(selectedSprint === 'Sprint 24' ? 'All Sprints' : 'Sprint 24');
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-4 h-4 text-slate-400" />
              <span>Active Sprint</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {selectedSprint === 'All Sprints' ? 'All' : selectedSprint}
            </span>
          </button>
        </div>

        <div className="p-3.5 m-3 rounded-2xl bg-[#122244] border border-blue-900/40 relative overflow-hidden text-white shadow-inner space-y-3">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="text-slate-300">Persistence</span>
            <span className={`flex items-center gap-1 ${apiConnected ? 'text-emerald-400' : 'text-amber-300'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${apiConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300'}`} />
              {apiConnected ? 'MongoDB Atlas' : 'Local Storage'}
            </span>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-rose-600/90 border border-slate-700/80 hover:border-rose-500 text-xs font-bold text-slate-200 hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Role / Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
