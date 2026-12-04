import React from 'react';
import {
  LayoutDashboard,
  Columns3,
  ListTodo,
  Milestone,
  Tags,
  BarChart3,
  Bell,
  MessageSquare,
  Settings,
  X,
  Sparkles,
  Layers
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const Sidebar = ({ isOpen, onClose }) => {
  const {
    viewMode,
    setViewMode,
    setIsCategoryModalOpen,
    setIsNotificationsDrawerOpen,
    unreadCount,
    selectedSprint,
    setSelectedSprint
  } = useTasks();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Sprint Workboard',
      icon: LayoutDashboard,
      active: viewMode === 'kanban',
      onClick: () => {
        setViewMode('kanban');
      }
    },
    {
      id: 'kanban',
      label: 'Live Kanban',
      icon: Columns3,
      active: viewMode === 'kanban',
      onClick: () => setViewMode('kanban')
    },
    {
      id: 'tasks',
      label: 'Task List',
      icon: ListTodo,
      active: viewMode === 'list',
      onClick: () => setViewMode('list')
    },
    {
      id: 'sprints',
      label: 'Sprint Planning',
      icon: Milestone,
      active: selectedSprint !== 'All Sprints',
      badge: 'Sprint 24',
      onClick: () => {
        setSelectedSprint(selectedSprint === 'Sprint 24' ? 'All Sprints' : 'Sprint 24');
      }
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: Tags,
      active: false,
      onClick: () => {
        setIsCategoryModalOpen(true);
      }
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      active: false,
      badge: unreadCount > 0 ? String(unreadCount) : null,
      onClick: () => {
        setIsNotificationsDrawerOpen(true);
      }
    },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: MessageSquare,
      active: false
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      active: false
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-64 bg-[#0a162e] text-slate-300 flex flex-col justify-between border-r border-slate-800/80 transition-transform duration-300 ease-in-out shrink-0 select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Brand Header */}
        <div className="p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Brand Logo */}
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <Layers className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="font-black text-white text-lg tracking-tight leading-none">
                  TaskLens
                </h1>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide">
                  Sprint Management
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3.5 py-2 space-y-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.onClick) item.onClick();
                  if (window.innerWidth < 1024) onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  item.active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${item.active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.badge === 'Sprint 24'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom: Visual Graphic Banner Card */}
        <div className="p-3.5 m-3 rounded-2xl bg-[#122244] border border-blue-900/40 relative overflow-hidden text-white shadow-inner">
          <div className="relative z-10">
            <h4 className="text-xs font-bold leading-snug">
              Reduce Bottlenecks.
            </h4>
            <h4 className="text-xs font-bold leading-snug text-blue-300">
              Improve Sprint Flow.
            </h4>
            <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
              Deliver high-quality software on time, every sprint.
            </p>
          </div>

          {/* SVG Illustration */}
          <div className="mt-3 pt-2 border-t border-blue-900/40 flex justify-center items-center">
            <svg
              className="w-full h-16 text-blue-400/80"
              viewBox="0 0 200 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="70" y="8" width="60" height="42" rx="4" fill="#1e3a6e" stroke="#3b82f6" strokeWidth="1.5" />
              <line x1="78" y1="18" x2="110" y2="18" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" />
              <line x1="78" y1="26" x2="102" y2="26" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="78" y="33" width="16" height="10" rx="2" fill="#2563eb" />
              <rect x="100" y="33" width="16" height="10" rx="2" fill="#10b981" />
              <circle cx="45" cy="24" r="7" fill="#fbbf24" />
              <path d="M36 46C36 38 41 34 45 34C49 34 54 38 54 46V54H36V46Z" fill="#3b82f6" />
              <path d="M47 38L62 30" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="155" cy="28" r="7" fill="#f472b6" />
              <path d="M146 50C146 42 151 38 155 38C159 38 164 42 164 50V56H146V50Z" fill="#8b5cf6" />
              <rect x="25" y="54" width="150" height="4" rx="2" fill="#334155" />
              <rect x="35" y="58" width="4" height="18" rx="1" fill="#1e293b" />
              <rect x="160" y="58" width="4" height="18" rx="1" fill="#1e293b" />
            </svg>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
