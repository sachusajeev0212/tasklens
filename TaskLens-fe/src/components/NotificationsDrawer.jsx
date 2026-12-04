import React from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  PlusCircle,
  Trash2,
  Clock,
  RotateCcw,
  Check
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const NotificationsDrawer = ({ isOpen, onClose }) => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearAllNotifications,
    unreadCount,
    openDetailsModal,
    tasks
  } = useTasks();

  if (!isOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'resolve':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'create':
        return <PlusCircle className="w-4 h-4 text-blue-600" />;
      case 'delete':
        return <Trash2 className="w-4 h-4 text-rose-600" />;
      case 'reopen':
        return <RotateCcw className="w-4 h-4 text-amber-600" />;
      default:
        return <Clock className="w-4 h-4 text-purple-600" />;
    }
  };

  const handleNotificationClick = (n) => {
    markNotificationAsRead(n.id);
    if (n.taskId) {
      const task = tasks.find(t => String(t.id) === String(n.taskId));
      if (task) {
        openDetailsModal(task);
        onClose();
      }
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-2xs z-50 transition-opacity"
      />

      {/* Drawer */}
      <div className="fixed top-0 bottom-0 right-0 w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col animate-slide-up sm:animate-fade-in text-xs">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Notifications
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">
                {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="px-2 py-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors cursor-pointer"
                title="Mark all as read"
              >
                Mark read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List of Notifications */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer relative ${
                  n.read
                    ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    : 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-900 shadow-xs'
                }`}
              >
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 absolute top-3.5 right-3" />
                )}

                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 pr-3">
                    <span className="font-bold text-slate-900 dark:text-white block text-xs">
                      {n.title}
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {n.message}
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-1.5 font-medium">
                      {n.time || 'Just now'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <Bell className="w-6 h-6 stroke-[1.5]" />
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                No notifications yet
              </span>
              <p className="text-[11px] mt-1 max-w-[200px]">
                Activity alerts, task resolutions, and sprint milestones will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex justify-between items-center">
            <button
              onClick={clearAllNotifications}
              className="text-[11px] font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              Clear all alerts
            </button>
            <span className="text-[10px] text-slate-400 font-medium">
              {notifications.length} total
            </span>
          </div>
        )}
      </div>
    </>
  );
};

export default NotificationsDrawer;
