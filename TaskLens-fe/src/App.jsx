import React, { useState } from 'react';
import { ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { TaskProvider, useTasks } from './context/TaskContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import FilterBar from './components/FilterBar';
import KanbanBoard from './components/KanbanBoard';
import TaskListView from './components/TaskListView';
import BottomStatusBar from './components/BottomStatusBar';
import TaskModal from './components/TaskModal';
import TaskDetailsModal from './components/TaskDetailsModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import CategoryModal from './components/CategoryModal';
import NotificationsDrawer from './components/NotificationsDrawer';

const TaskDashboard = () => {
  const {
    viewMode,
    loading,
    isNotificationsDrawerOpen,
    setIsNotificationsDrawerOpen
  } = useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors overflow-x-hidden">
      {/* 1. Left Sidebar Navigation */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* 2. Main Content Right Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Navbar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />

        {/* Scrollable Dashboard Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-6 space-y-5 max-w-[1600px] w-full mx-auto">
          {/* Top 5 Vibrant Gradient KPI Cards */}
          <StatsOverview />

          {/* Interactive Search & Filter Controls */}
          <FilterBar />

          {/* Main Workboard View (Kanban / List - No charts as requested) */}
          {loading ? (
            <div className="h-72 flex flex-col items-center justify-center text-slate-400">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
              <span className="text-xs font-semibold">Loading sprint tasks...</span>
            </div>
          ) : (
            <div className="min-h-[480px]">
              {viewMode === 'list' ? <TaskListView /> : <KanbanBoard />}
            </div>
          )}

          {/* Bottom 5 Status Pills */}
          <BottomStatusBar />
        </main>
      </div>

      {/* Interactive Global Modals & Drawers */}
      <TaskModal />
      <TaskDetailsModal />
      <DeleteConfirmModal />
      <CategoryModal />
      <NotificationsDrawer
        isOpen={isNotificationsDrawerOpen}
        onClose={() => setIsNotificationsDrawerOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={2200}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="light"
        transition={Slide}
      />
    </div>
  );
};

function App() {
  return (
    <TaskProvider>
      <TaskDashboard />
    </TaskProvider>
  );
}

export default App;
