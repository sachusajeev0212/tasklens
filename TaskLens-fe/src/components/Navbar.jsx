import React, { useState } from 'react';
import {
  Menu,
  ChevronDown,
  Calendar,
  Bell,
  Plus,
  Moon,
  Sun,
  Download,
  RotateCcw
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import DefaultAvatar from './DefaultAvatar';

const Navbar = ({ onToggleSidebar }) => {
  const {
    openCreateModal,
    darkMode,
    toggleDarkMode,
    selectedSprint,
    setSelectedSprint,
    unreadCount,
    setIsNotificationsDrawerOpen
  } = useTasks();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Hamburger & Page Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5 stroke-[2.2]" />
          </button>

          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
              Sprint Dashboard
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 leading-none">
              Monitor your sprint performance & tasks in real-time
            </p>
          </div>
        </div>

        {/* Right: Controls, Dropdowns & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sprints Dropdown */}
          <div className="relative hidden md:block">
            <select
              value={selectedSprint}
              onChange={(e) => setSelectedSprint(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl px-3 py-1.5 pr-7 outline-none cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 shadow-xs transition-colors"
            >
              <option value="All Sprints">All Sprints</option>
              <option value="Sprint 24">Sprint 24 (Active)</option>
              <option value="Sprint 23">Sprint 23 (Completed)</option>
              <option value="Sprint 25">Sprint 25 (Upcoming)</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          {/* Date Indicator Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-xs">
            <span>26 Oct 2026</span>
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* New Task Action Button */}
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">New Task</span>
          </button>

          {/* Notification Bell with Badge */}
          <button
            onClick={() => setIsNotificationsDrawerOpen(true)}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title="Open Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-extrabold text-[9px] flex items-center justify-center ring-2 ring-white dark:ring-slate-900 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Theme Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Admin Profile Area with Default Avatar (No external photos) */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <DefaultAvatar name="Admin User" size="md" className="bg-blue-600 text-white shadow-xs" />
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-slate-900 dark:text-white block leading-tight">
                Hi, Admin
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block leading-tight">
                Administrator
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
