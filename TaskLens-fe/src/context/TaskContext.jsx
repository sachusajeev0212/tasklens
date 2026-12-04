import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import {
  getAllTasksApi,
  addTaskApi,
  updateTaskApi,
  deleteTaskApi,
  getCategoriesApi,
  addCategoryApi,
  deleteCategoryApi,
  getNotificationsApi,
  addNotificationApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  clearNotificationsApi,
  resetToDemoData,
  computeStats
} from '../services/allApis';
import { fireCelebration } from '../utils/helpers';

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // View and Filter states
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedSprint, setSelectedSprint] = useState('All Sprints');

  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('tasklens_theme') === 'dark';
  });

  // Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isNotificationsDrawerOpen, setIsNotificationsDrawerOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTaskDetails, setSelectedTaskDetails] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tasklens_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tasklens_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  // Load tasks, categories, and notifications
  const loadData = async () => {
    setLoading(true);
    try {
      const [taskRes, catRes, notifRes] = await Promise.all([
        getAllTasksApi(),
        getCategoriesApi(),
        getNotificationsApi()
      ]);
      setTasks(taskRes || []);
      setCategories(catRes || []);
      setNotifications(notifRes || []);
    } catch (e) {
      console.error('Error loading tasks:', e);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered tasks calculation
  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesSearch =
        !query ||
        t.title?.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query) ||
        t.category?.toLowerCase().includes(query) ||
        t.tags?.some(tag => tag.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === 'All' || t.category === selectedCategory;

      const matchesPriority =
        selectedPriority === 'All' || t.priority === selectedPriority;

      const matchesStatus =
        selectedStatus === 'All' || t.status === selectedStatus;

      const matchesSprint =
        selectedSprint === 'All Sprints' ||
        (selectedSprint.includes('24') && (!t.sprint || t.sprint === 'Sprint 24')) ||
        t.sprint === selectedSprint;

      return matchesSearch && matchesCategory && matchesPriority && matchesStatus && matchesSprint;
    });
  }, [tasks, searchQuery, selectedCategory, selectedPriority, selectedStatus, selectedSprint]);

  // Derived statistics
  const stats = useMemo(() => computeStats(tasks), [tasks]);

  // Dynamic Unread Notification Count
  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  // Helper to add in-app notification
  const notify = async ({ title, message, type = 'info', taskId = null }) => {
    const newNotif = {
      title,
      message,
      type,
      taskId,
      time: 'Just now'
    };
    try {
      const saved = await addNotificationApi(newNotif);
      setNotifications(prev => [saved, ...prev]);
    } catch (e) {
      setNotifications(prev => [{ ...newNotif, id: Date.now(), read: false }, ...prev]);
    }
  };

  // CRUD Actions
  const createTask = async (taskData) => {
    try {
      const created = await addTaskApi(taskData);
      setTasks(prev => [created, ...prev]);
      toast.success(`Task "${created.title}" created successfully!`);

      // Add notification
      await notify({
        title: 'New Task Created',
        message: `"${created.title}" was added to ${created.status || 'To Do'}.`,
        type: 'create',
        taskId: created.id
      });

      return created;
    } catch (err) {
      toast.error('Failed to create task');
      throw err;
    }
  };

  const updateTask = async (id, updatedFields) => {
    try {
      const updated = await updateTaskApi(id, updatedFields);
      setTasks(prev => prev.map(t => String(t.id) === String(id) ? { ...t, ...updated } : t));
      
      // Trigger celebration & notification if marked Completed
      if (updatedFields.status === 'Completed') {
        fireCelebration();
        await notify({
          title: 'Task Resolved',
          message: `Task #${id} has been marked as Resolved.`,
          type: 'resolve',
          taskId: id
        });
      } else if (updatedFields.status === 'In Progress') {
        await notify({
          title: 'Task In Progress',
          message: `Task #${id} is now In Progress.`,
          type: 'reopen',
          taskId: id
        });
      }

      toast.success('Task updated successfully!');
      return updated;
    } catch (err) {
      toast.error('Failed to update task');
      throw err;
    }
  };

  const deleteTask = async (id) => {
    try {
      const taskToDeleteObj = tasks.find(t => String(t.id) === String(id));
      await deleteTaskApi(id);
      setTasks(prev => prev.filter(t => String(t.id) !== String(id)));
      if (selectedTaskDetails && String(selectedTaskDetails.id) === String(id)) {
        setSelectedTaskDetails(null);
      }
      toast.success('Task deleted successfully!');

      await notify({
        title: 'Task Deleted',
        message: taskToDeleteObj ? `"${taskToDeleteObj.title}" was removed.` : `Task #${id} deleted.`,
        type: 'delete'
      });

      return true;
    } catch (err) {
      toast.error('Failed to delete task');
      throw err;
    }
  };

  // Drag and drop status transition
  const moveTaskStatus = async (taskId, newStatus) => {
    const task = tasks.find(t => String(t.id) === String(taskId));
    if (!task || task.status === newStatus) return;

    // Optimistic UI update
    setTasks(prev => prev.map(t => String(t.id) === String(taskId) ? { ...t, status: newStatus } : t));

    if (newStatus === 'Completed') {
      fireCelebration();
      await notify({
        title: 'Task Resolved',
        message: `"${task.title}" marked as Completed!`,
        type: 'resolve',
        taskId: task.id
      });
    }

    try {
      await updateTaskApi(taskId, { status: newStatus });
      toast.info(`Moved to ${newStatus}`);
    } catch (e) {
      toast.error('Status sync error');
      loadData();
    }
  };

  // Toggle subtask completion
  const toggleSubtask = async (taskId, subtaskId) => {
    const task = tasks.find(t => String(t.id) === String(taskId));
    if (!task) return;

    const updatedSubtasks = task.subtasks.map(s =>
      String(s.id) === String(subtaskId) ? { ...s, completed: !s.completed } : s
    );

    const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every(s => s.completed);

    const updatedFields = {
      subtasks: updatedSubtasks,
      ...(allDone && task.status !== 'Completed' ? { status: 'Completed' } : {})
    };

    if (allDone) {
      fireCelebration();
      toast.success('All subtasks completed! Task marked as Completed.');
    }

    // Update local state immediately
    setTasks(prev => prev.map(t => String(t.id) === String(taskId) ? { ...t, ...updatedFields } : t));
    if (selectedTaskDetails && String(selectedTaskDetails.id) === String(taskId)) {
      setSelectedTaskDetails(prev => ({ ...prev, ...updatedFields }));
    }

    await updateTaskApi(taskId, updatedFields);
  };

  // Category Actions
  const addCategory = async (catData) => {
    try {
      const created = await addCategoryApi(catData);
      setCategories(prev => [...prev, created]);
      return created;
    } catch (e) {
      throw e;
    }
  };

  const deleteCategory = async (id) => {
    try {
      await deleteCategoryApi(id);
      setCategories(prev => prev.filter(c => String(c.id) !== String(id)));
      return true;
    } catch (e) {
      throw e;
    }
  };

  // Notification Actions
  const markNotificationAsRead = async (id) => {
    setNotifications(prev => prev.map(n => String(n.id) === String(id) ? { ...n, read: true } : n));
    await markNotificationReadApi(id);
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications(await markAllNotificationsReadApi());
  };

  const clearAllNotifications = async () => {
    setNotifications([]);
    await clearNotificationsApi();
  };

  // Reset to empty clean slate
  const handleResetDemo = () => {
    const resetTasks = resetToDemoData();
    setTasks(resetTasks);
    setNotifications([]);
    toast.info('Workspace reset to clean slate');
  };

  // Modal open helpers
  const openCreateModal = () => {
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const openDetailsModal = (task) => {
    setSelectedTaskDetails(task);
  };

  const confirmDeleteTask = (task) => {
    setTaskToDelete(task);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        categories,
        loading,
        stats,
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedPriority,
        setSelectedPriority,
        selectedStatus,
        setSelectedStatus,
        selectedSprint,
        setSelectedSprint,
        darkMode,
        toggleDarkMode,
        createTask,
        updateTask,
        deleteTask,
        moveTaskStatus,
        toggleSubtask,
        handleResetDemo,
        // Categories
        addCategory,
        deleteCategory,
        isCategoryModalOpen,
        setIsCategoryModalOpen,
        // Notifications
        notifications,
        unreadCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearAllNotifications,
        isNotificationsDrawerOpen,
        setIsNotificationsDrawerOpen,
        // Modals
        isTaskModalOpen,
        setIsTaskModalOpen,
        taskToEdit,
        openCreateModal,
        openEditModal,
        selectedTaskDetails,
        setSelectedTaskDetails,
        openDetailsModal,
        taskToDelete,
        setTaskToDelete,
        confirmDeleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
