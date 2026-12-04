import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  getAllTasksApi,
  addTaskApi,
  updateTaskApi,
  addTaskCommentApi,
  deleteTaskApi,
  getCategoriesApi,
  addCategoryApi,
  deleteCategoryApi,
  getMembersApi,
  addMemberApi,
  updateMemberApi,
  deleteMemberApi,
  getNotificationsApi,
  addNotificationApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  clearNotificationsApi,
  resetToDemoData,
  checkApiHealth,
  computeStats
} from '../services/allApis';
import { fireCelebration, isOverdue } from '../utils/helpers';
import { useAuth } from './AuthContext';

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { user, isAuthenticated, isManager } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  // View and Filter states
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedSprint, setSelectedSprint] = useState('All Sprints');
  const [selectedAssignee, setSelectedAssignee] = useState('All');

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

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [healthy, taskRes, catRes, notifRes, memberRes] = await Promise.all([
        checkApiHealth(),
        getAllTasksApi(),
        getCategoriesApi(),
        getNotificationsApi(),
        getMembersApi()
      ]);
      setApiConnected(healthy);
      setTasks(taskRes || []);
      setCategories(catRes || []);
      setNotifications(notifRes || []);
      setMembers(memberRes || []);
    } catch (e) {
      console.error('Error loading workspace data:', e);
      toast.error('Failed to load workspace data');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadData();
  }, [loadData, user?.id, user?.role]);

  // Role-scoped tasks: Manager sees all tasks; Employee sees assigned tasks
  const roleTasks = useMemo(() => {
    if (!user) return [];
    if (isManager) return tasks;

    return tasks.filter((t) => {
      const assigneeIdMatch =
        String(t.assigneeId || '') === String(user.id) ||
        String(t.assignee?.id || '') === String(user.id);
      const emailMatch =
        t.assignee?.email &&
        user.email &&
        t.assignee.email.toLowerCase() === user.email.toLowerCase();
      const nameMatch =
        (typeof t.assignee === 'object' ? t.assignee?.name : t.assignee)?.toLowerCase() ===
        user.name?.toLowerCase();
      return assigneeIdMatch || emailMatch || nameMatch;
    });
  }, [tasks, user, isManager]);

  // Filtered tasks calculation (with Overdue support!)
  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return roleTasks.filter((t) => {
      const assigneeName =
        typeof t.assignee === 'object' ? t.assignee?.name || '' : t.assignee || '';

      const matchesSearch =
        !query ||
        t.title?.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query) ||
        t.category?.toLowerCase().includes(query) ||
        assigneeName.toLowerCase().includes(query) ||
        t.tags?.some((tag) => tag.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === 'All' || t.category === selectedCategory;

      const matchesPriority =
        selectedPriority === 'All' || t.priority === selectedPriority;

      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'Overdue'
          ? isOverdue(t.dueDate, t.status)
          : t.status === selectedStatus);

      const matchesSprint =
        selectedSprint === 'All Sprints' ||
        (selectedSprint.includes('24') && (!t.sprint || t.sprint === 'Sprint 24')) ||
        t.sprint === selectedSprint;

      const matchesAssignee =
        !isManager ||
        selectedAssignee === 'All' ||
        String(t.assigneeId || t.assignee?.id || '') === String(selectedAssignee) ||
        assigneeName === selectedAssignee;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus &&
        matchesSprint &&
        matchesAssignee
      );
    });
  }, [
    roleTasks,
    searchQuery,
    selectedCategory,
    selectedPriority,
    selectedStatus,
    selectedSprint,
    selectedAssignee,
    isManager
  ]);

  // Derived statistics for the current role scope
  const stats = useMemo(() => computeStats(roleTasks), [roleTasks]);

  // Per-member stats computed live from tasks
  const membersWithStats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return members.map((member) => {
      const mTasks = tasks.filter(
        (t) =>
          String(t.assigneeId || '') === String(member.id) ||
          String(t.assignee?.id || '') === String(member.id) ||
          (t.assignee?.email && member.email && t.assignee.email.toLowerCase() === member.email.toLowerCase()) ||
          (t.assignee?.name && member.name && t.assignee.name.toLowerCase() === member.name.toLowerCase())
      );
      const completed = mTasks.filter((t) => t.status === 'Completed').length;
      const inProgress = mTasks.filter((t) => t.status === 'In Progress').length;
      const pending = mTasks.filter((t) => t.status === 'To Do' || t.status === 'In Review').length;
      const overdue = mTasks.filter(
        (t) => t.status !== 'Completed' && t.dueDate && t.dueDate < today
      ).length;
      return {
        ...member,
        stats: {
          total: mTasks.length,
          completed,
          inProgress,
          pending,
          overdue,
          completionRate: mTasks.length > 0 ? Math.round((completed / mTasks.length) * 100) : 0
        }
      };
    });
  }, [members, tasks]);

  // Dynamic Unread Notification Count
  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  // Helper to add in-app notification
  const notify = async ({ title, message, type = 'info', taskId = null, recipientId = null }) => {
    const newNotif = {
      title,
      message,
      type,
      taskId,
      recipientId,
      time: 'Just now'
    };
    try {
      const saved = await addNotificationApi(newNotif);
      setNotifications((prev) => [saved, ...prev]);
    } catch {
      setNotifications((prev) => [{ ...newNotif, id: Date.now(), read: false }, ...prev]);
    }
  };

  // Task CRUD Actions
  const createTask = async (taskData) => {
    try {
      const created = await addTaskApi(taskData);
      setTasks((prev) => [created, ...prev]);
      toast.success(`Task "${created.title}" created & assigned!`);

      await notify({
        title: 'New Task Assigned',
        message: `"${created.title}" assigned to ${created.assignee?.name || 'team'}.`,
        type: 'create',
        taskId: created.id,
        recipientId: created.assigneeId || created.assignee?.id || null
      });

      return created;
    } catch (err) {
      toast.error(err.message || 'Failed to create task');
      throw err;
    }
  };

  const updateTask = async (id, updatedFields) => {
    try {
      const updated = await updateTaskApi(id, updatedFields);
      setTasks((prev) =>
        prev.map((t) => (String(t.id) === String(id) ? { ...t, ...updated } : t))
      );

      if (updatedFields.status === 'Completed') {
        fireCelebration();
        await notify({
          title: 'Task Completed',
          message: `"${updated?.title || `Task #${id}`}" was marked as Completed.`,
          type: 'resolve',
          taskId: id
        });
      } else if (updatedFields.status === 'In Progress') {
        await notify({
          title: 'Task In Progress',
          message: `"${updated?.title || `Task #${id}`}" is now In Progress.`,
          type: 'reopen',
          taskId: id
        });
      }

      toast.success('Task updated successfully!');
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to update task');
      throw err;
    }
  };

  const addComment = async (taskId, text) => {
    try {
      const updated = await addTaskCommentApi(taskId, text, user);
      setTasks((prev) =>
        prev.map((t) => (String(t.id) === String(taskId) ? updated : t))
      );
      if (selectedTaskDetails && String(selectedTaskDetails.id) === String(taskId)) {
        setSelectedTaskDetails(updated);
      }
      toast.success('Comment posted');
      return updated;
    } catch (err) {
      toast.error('Failed to post comment');
      throw err;
    }
  };

  const deleteTask = async (id) => {
    try {
      const taskToDeleteObj = tasks.find((t) => String(t.id) === String(id));
      await deleteTaskApi(id);
      setTasks((prev) => prev.filter((t) => String(t.id) !== String(id)));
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
      toast.error(err.message || 'Failed to delete task');
      throw err;
    }
  };

  const moveTaskStatus = async (taskId, newStatus) => {
    const task = tasks.find((t) => String(t.id) === String(taskId));
    if (!task || task.status === newStatus) return;

    setTasks((prev) =>
      prev.map((t) => (String(t.id) === String(taskId) ? { ...t, status: newStatus } : t))
    );

    if (newStatus === 'Completed') {
      fireCelebration();
      await notify({
        title: 'Task Completed',
        message: `"${task.title}" marked as Completed!`,
        type: 'resolve',
        taskId: task.id
      });
    }

    try {
      await updateTaskApi(taskId, {
        status: newStatus,
        ...(newStatus === 'Completed' ? { resolvedAt: new Date().toISOString() } : {})
      });
      toast.info(`Moved to ${newStatus}`);
    } catch {
      toast.error('Status sync error');
      loadData();
    }
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    const task = tasks.find((t) => String(t.id) === String(taskId));
    if (!task) return;

    const updatedSubtasks = (task.subtasks || []).map((s) =>
      String(s.id) === String(subtaskId) ? { ...s, completed: !s.completed } : s
    );

    const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every((s) => s.completed);

    const updatedFields = {
      subtasks: updatedSubtasks,
      ...(allDone && task.status !== 'Completed'
        ? { status: 'Completed', resolvedAt: new Date().toISOString() }
        : {})
    };

    if (allDone && task.status !== 'Completed') {
      fireCelebration();
      toast.success('All subtasks completed! Task marked as Completed.');
    }

    setTasks((prev) =>
      prev.map((t) => (String(t.id) === String(taskId) ? { ...t, ...updatedFields } : t))
    );
    if (selectedTaskDetails && String(selectedTaskDetails.id) === String(taskId)) {
      setSelectedTaskDetails((prev) => ({ ...prev, ...updatedFields }));
    }

    await updateTaskApi(taskId, updatedFields);
  };

  // Team Member CRUD Actions (Manager)
  const createMember = async (memberData) => {
    try {
      const created = await addMemberApi(memberData);
      setMembers((prev) => [...prev, created]);
      toast.success(`Team member "${created.name}" added!`);
      return created;
    } catch (err) {
      toast.error(err.message || 'Failed to add team member');
      throw err;
    }
  };

  const updateMember = async (id, updates) => {
    try {
      const updated = await updateMemberApi(id, updates);
      setMembers((prev) =>
        prev.map((m) => (String(m.id) === String(id) ? { ...m, ...updated } : m))
      );
      toast.success('Team member updated');
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to update team member');
      throw err;
    }
  };

  const removeMember = async (id) => {
    try {
      await deleteMemberApi(id);
      setMembers((prev) => prev.filter((m) => String(m.id) !== String(id)));
      toast.success('Team member removed');
      return true;
    } catch (err) {
      toast.error(err.message || 'Failed to remove team member');
      throw err;
    }
  };

  // Category Actions
  const addCategory = async (catData) => {
    const created = await addCategoryApi(catData);
    setCategories((prev) => [...prev, created]);
    return created;
  };

  const deleteCategory = async (id) => {
    await deleteCategoryApi(id);
    setCategories((prev) => prev.filter((c) => String(c.id) !== String(id)));
    return true;
  };

  // Notification Actions
  const markNotificationAsRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (String(n.id) === String(id) ? { ...n, read: true } : n))
    );
    await markNotificationReadApi(id);
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications(await markAllNotificationsReadApi());
  };

  const clearAllNotifications = async () => {
    setNotifications([]);
    await clearNotificationsApi();
  };

  const handleResetDemo = () => {
    const resetTasks = resetToDemoData();
    setTasks(resetTasks);
    setNotifications([]);
    toast.info('Local demo workspace restored');
  };

  // Modal helpers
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
        tasks: roleTasks,
        allTasks: tasks,
        filteredTasks,
        members: membersWithStats,
        categories,
        loading,
        apiConnected,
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
        selectedAssignee,
        setSelectedAssignee,
        darkMode,
        toggleDarkMode,
        reloadData: loadData,
        createTask,
        updateTask,
        addComment,
        deleteTask,
        moveTaskStatus,
        toggleSubtask,
        createMember,
        updateMember,
        removeMember,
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
        confirmDeleteTask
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
