import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import TaskModal from './TaskModal';
import TaskDetailsModal from './TaskDetailsModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import CategoryModal from './CategoryModal';
import NotificationsDrawer from './NotificationsDrawer';
import { useTasks } from '../context/TaskContext';

const Layout = ({ title, subtitle }) => {
  const { isNotificationsDrawerOpen, setIsNotificationsDrawerOpen } = useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors overflow-x-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          title={title}
          subtitle={subtitle}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-6 space-y-5 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <TaskModal />
      <TaskDetailsModal />
      <DeleteConfirmModal />
      <CategoryModal />
      <NotificationsDrawer
        isOpen={isNotificationsDrawerOpen}
        onClose={() => setIsNotificationsDrawerOpen(false)}
      />
    </div>
  );
};

export default Layout;
