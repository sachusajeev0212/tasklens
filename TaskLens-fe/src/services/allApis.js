import { BASEURL } from '../BaseUrl';
import commonApi from './commonApi';
import { initialTasks, initialCategories } from './mockData';

const STORAGE_PREFIX = 'tasklens_';

const getStored = (key, fallback) => {
  try {
    const val = localStorage.getItem(STORAGE_PREFIX + key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

const setStored = (key, value) => {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage error:', e);
  }
};

// Compute dynamic stats helper
export const computeStats = (tasks = []) => {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const todo = tasks.filter(t => t.status === 'To Do').length;
  const inReview = tasks.filter(t => t.status === 'In Review').length;
  const overdue = tasks.filter(t => t.status !== 'Completed' && t.dueDate && t.dueDate < todayStr).length;

  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    totalTasks: total,
    completedTasks: completed,
    inProgressTasks: inProgress,
    todoTasks: todo,
    inReviewTasks: inReview,
    overdueTasks: overdue,
    completionRate: rate
  };
};

// ==================== TASKS CRUD ====================
export const getAllTasksApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/tasks`, '');
    if (res && res.status >= 200 && res.status < 300) {
      setStored('tasks', res.data || []);
      return res.data || [];
    }
  } catch (e) {
    console.info('JSON Server offline, using local store for tasks');
  }
  return getStored('tasks', []);
};

export const addTaskApi = async (taskData) => {
  const current = getStored('tasks', []);
  const newId = current.length > 0 ? Math.max(...current.map(t => Number(t.id) || 0)) + 1 : 1;
  const newTask = {
    ...taskData,
    id: newId,
    createdAt: taskData.createdAt || new Date().toISOString(),
    status: taskData.status || 'To Do',
    sprint: taskData.sprint || 'Sprint 24',
    subtasks: taskData.subtasks || []
  };

  try {
    const res = await commonApi('POST', `${BASEURL}/tasks`, newTask);
    if (res && res.status >= 200 && res.status < 300) {
      const updated = [res.data, ...current];
      setStored('tasks', updated);
      return res.data;
    }
  } catch (e) {
    console.info('JSON Server offline, adding task locally');
  }

  const updated = [newTask, ...current];
  setStored('tasks', updated);
  return newTask;
};

export const updateTaskApi = async (id, updatedFields) => {
  try {
    const res = await commonApi('PATCH', `${BASEURL}/tasks/${id}`, updatedFields);
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('tasks', []);
      const updated = current.map(t => String(t.id) === String(id) ? { ...t, ...res.data } : t);
      setStored('tasks', updated);
      return res.data;
    }
  } catch (e) {
    console.info('JSON Server offline, updating task locally');
  }

  const current = getStored('tasks', []);
  const updated = current.map(t => String(t.id) === String(id) ? { ...t, ...updatedFields } : t);
  setStored('tasks', updated);
  return updated.find(t => String(t.id) === String(id));
};

export const deleteTaskApi = async (id) => {
  try {
    const res = await commonApi('DELETE', `${BASEURL}/tasks/${id}`, {});
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('tasks', []);
      const filtered = current.filter(t => String(t.id) !== String(id));
      setStored('tasks', filtered);
      return true;
    }
  } catch (e) {
    console.info('JSON Server offline, deleting task locally');
  }

  const current = getStored('tasks', []);
  const filtered = current.filter(t => String(t.id) !== String(id));
  setStored('tasks', filtered);
  return true;
};

// ==================== CATEGORIES CRUD ====================
export const getCategoriesApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/categories`, '');
    if (res && res.status >= 200 && res.status < 300) {
      setStored('categories', res.data);
      return res.data;
    }
  } catch (e) {}
  return getStored('categories', initialCategories);
};

export const addCategoryApi = async (categoryData) => {
  const current = getStored('categories', initialCategories);
  const newId = current.length > 0 ? Math.max(...current.map(c => Number(c.id) || 0)) + 1 : 1;
  const newCat = {
    ...categoryData,
    id: newId
  };

  try {
    const res = await commonApi('POST', `${BASEURL}/categories`, newCat);
    if (res && res.status >= 200 && res.status < 300) {
      const updated = [...current, res.data];
      setStored('categories', updated);
      return res.data;
    }
  } catch (e) {}

  const updated = [...current, newCat];
  setStored('categories', updated);
  return newCat;
};

export const deleteCategoryApi = async (id) => {
  try {
    const res = await commonApi('DELETE', `${BASEURL}/categories/${id}`, {});
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('categories', initialCategories);
      const filtered = current.filter(c => String(c.id) !== String(id));
      setStored('categories', filtered);
      return true;
    }
  } catch (e) {}

  const current = getStored('categories', initialCategories);
  const filtered = current.filter(c => String(c.id) !== String(id));
  setStored('categories', filtered);
  return true;
};

// ==================== NOTIFICATIONS ====================
export const getNotificationsApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/notifications`, '');
    if (res && res.status >= 200 && res.status < 300) {
      setStored('notifications', res.data || []);
      return res.data || [];
    }
  } catch (e) {}
  return getStored('notifications', []);
};

export const addNotificationApi = async (notif) => {
  const current = getStored('notifications', []);
  const newNotif = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    read: false,
    ...notif
  };

  try {
    const res = await commonApi('POST', `${BASEURL}/notifications`, newNotif);
    if (res && res.status >= 200 && res.status < 300) {
      const updated = [res.data, ...current];
      setStored('notifications', updated);
      return res.data;
    }
  } catch (e) {}

  const updated = [newNotif, ...current];
  setStored('notifications', updated);
  return newNotif;
};

export const markNotificationReadApi = async (id) => {
  const current = getStored('notifications', []);
  const updated = current.map(n => String(n.id) === String(id) ? { ...n, read: true } : n);
  setStored('notifications', updated);
  try {
    await commonApi('PATCH', `${BASEURL}/notifications/${id}`, { read: true });
  } catch (e) {}
  return updated;
};

export const markAllNotificationsReadApi = async () => {
  const updated = getStored('notifications', []).map(n => ({ ...n, read: true }));
  setStored('notifications', updated);
  try {
    await commonApi('PATCH', `${BASEURL}/notifications/read-all`, {});
  } catch (e) {}
  return updated;
};

export const clearNotificationsApi = async () => {
  setStored('notifications', []);
  try {
    await commonApi('DELETE', `${BASEURL}/notifications`, {});
  } catch (e) {}
  return [];
};

// Reset demo data - starts empty as requested by user
export const resetToDemoData = () => {
  setStored('tasks', []);
  setStored('notifications', []);
  return [];
};
