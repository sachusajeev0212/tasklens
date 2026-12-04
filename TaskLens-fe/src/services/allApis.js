import { BASEURL } from '../BaseUrl';
import commonApi from './commonApi';
import { initialTasks, initialCategories, initialMembers } from './mockData';

const STORAGE_PREFIX = 'teamtask_';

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
  const todayStr = new Date().toISOString().slice(0, 10);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const todo = tasks.filter((t) => t.status === 'To Do').length;
  const inReview = tasks.filter((t) => t.status === 'In Review').length;
  const overdue = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && t.dueDate < todayStr
  ).length;

  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    totalTasks: total,
    completedTasks: completed,
    inProgressTasks: inProgress,
    todoTasks: todo,
    pendingTasks: todo + inReview,
    inReviewTasks: inReview,
    overdueTasks: overdue,
    completionRate: rate
  };
};

// ==================== AUTH & DEMO ACCOUNTS ====================
export const checkApiHealth = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/health`, '');
    return Boolean(res && res.status === 200 && res.data?.ok);
  } catch {
    return false;
  }
};

export const loginApi = async (credentials) => {
  try {
    const res = await commonApi('POST', `${BASEURL}/auth/login`, credentials);
    if (res && res.status >= 200 && res.status < 300) {
      return { ok: true, data: res.data, mode: 'atlas' };
    }
    if (res && res.status >= 400) {
      return { ok: false, error: res.data?.error || 'Invalid credentials' };
    }
  } catch {
    // Offline local fallback for demo & registered local accounts
    const localMembers = getStored('members', initialMembers);
    const found = localMembers.find(
      (m) => m.email.toLowerCase() === String(credentials.email).trim().toLowerCase()
    );
    if (found) {
      return {
        ok: true,
        mode: 'local',
        data: {
          token: `local-token-${found.id}`,
          user: found
        }
      };
    }
    return { ok: false, error: 'Backend offline and account not found in Local Storage' };
  }
  return { ok: false, error: 'Unable to sign in' };
};

export const registerApi = async (payload) => {
  try {
    const res = await commonApi('POST', `${BASEURL}/auth/register`, payload);
    if (res && res.status >= 200 && res.status < 300) {
      return { ok: true, data: res.data, mode: 'atlas' };
    }
    if (res && res.status >= 400) {
      return { ok: false, error: res.data?.error || 'Registration failed' };
    }
  } catch {
    const current = getStored('members', initialMembers);
    const exists = current.some(
      (m) => m.email.toLowerCase() === String(payload.email).trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists' };
    }
    const newUser = {
      id: `local-user-${Date.now()}`,
      name: payload.name,
      email: payload.email.toLowerCase(),
      role: payload.role === 'manager' ? 'manager' : 'employee',
      department: payload.department || 'Engineering',
      designation: payload.designation || (payload.role === 'manager' ? 'Team Manager' : 'Team Member'),
      active: true
    };
    setStored('members', [...current, newUser]);
    return {
      ok: true,
      mode: 'local',
      data: {
        token: `local-token-${newUser.id}`,
        user: newUser
      }
    };
  }
  return { ok: false, error: 'Unable to register' };
};

export const getDemoAccountsApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/auth/demo-accounts`, '');
    if (res && res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
      setStored('members', res.data);
      return res.data;
    }
  } catch {
    // fallback below
  }
  return getStored('members', initialMembers);
};

// ==================== TEAM MEMBERS CRUD ====================
export const getMembersApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/members`, '');
    if (res && res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
      setStored('members', res.data);
      return res.data;
    }
  } catch {
    console.info('Backend offline, using local store for team members');
  }
  return getStored('members', initialMembers);
};

export const addMemberApi = async (memberData) => {
  try {
    const res = await commonApi('POST', `${BASEURL}/members`, memberData);
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('members', initialMembers);
      setStored('members', [...current, res.data]);
      return res.data;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to add member');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
    console.info('Backend offline, adding team member locally');
  }

  const current = getStored('members', initialMembers);
  const newMember = {
    ...memberData,
    id: `local-emp-${Date.now()}`,
    active: true,
    stats: { total: 0, completed: 0, inProgress: 0, pending: 0, overdue: 0, completionRate: 0 }
  };
  setStored('members', [...current, newMember]);
  return newMember;
};

export const updateMemberApi = async (id, updates) => {
  try {
    const res = await commonApi('PATCH', `${BASEURL}/members/${id}`, updates);
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('members', initialMembers);
      setStored(
        'members',
        current.map((m) => (String(m.id) === String(id) ? { ...m, ...res.data } : m))
      );
      return res.data;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to update member');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
  }

  const current = getStored('members', initialMembers);
  const updated = current.map((m) => (String(m.id) === String(id) ? { ...m, ...updates } : m));
  setStored('members', updated);
  return updated.find((m) => String(m.id) === String(id));
};

export const deleteMemberApi = async (id) => {
  try {
    const res = await commonApi('DELETE', `${BASEURL}/members/${id}`, {});
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('members', initialMembers);
      setStored('members', current.filter((m) => String(m.id) !== String(id)));
      return true;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to remove member');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
  }

  const current = getStored('members', initialMembers);
  setStored('members', current.filter((m) => String(m.id) !== String(id)));
  return true;
};

// ==================== TASKS CRUD ====================
export const getAllTasksApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/tasks`, '');
    if (res && res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
      setStored('tasks', res.data);
      return res.data;
    }
  } catch {
    console.info('Backend offline, using local store for tasks');
  }
  return getStored('tasks', initialTasks);
};

export const addTaskApi = async (taskData) => {
  const current = getStored('tasks', initialTasks);
  const newTask = {
    ...taskData,
    id: `local-${Date.now()}`,
    createdAt: taskData.createdAt || new Date().toISOString(),
    status: taskData.status || 'To Do',
    sprint: taskData.sprint || 'Sprint 24',
    subtasks: taskData.subtasks || [],
    comments: taskData.comments || []
  };

  try {
    const res = await commonApi('POST', `${BASEURL}/tasks`, taskData);
    if (res && res.status >= 200 && res.status < 300) {
      const updated = [res.data, ...current];
      setStored('tasks', updated);
      return res.data;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to create task');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
    console.info('Backend offline, adding task locally');
  }

  const updated = [newTask, ...current];
  setStored('tasks', updated);
  return newTask;
};

export const updateTaskApi = async (id, updatedFields) => {
  try {
    const res = await commonApi('PATCH', `${BASEURL}/tasks/${id}`, updatedFields);
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('tasks', initialTasks);
      const updated = current.map((t) =>
        String(t.id) === String(id) ? { ...t, ...res.data } : t
      );
      setStored('tasks', updated);
      return res.data;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to update task');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
    console.info('Backend offline, updating task locally');
  }

  const current = getStored('tasks', initialTasks);
  const updated = current.map((t) =>
    String(t.id) === String(id) ? { ...t, ...updatedFields } : t
  );
  setStored('tasks', updated);
  return updated.find((t) => String(t.id) === String(id));
};

export const addTaskCommentApi = async (id, text, author) => {
  try {
    const res = await commonApi('POST', `${BASEURL}/tasks/${id}/comments`, { text });
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('tasks', initialTasks);
      setStored(
        'tasks',
        current.map((t) => (String(t.id) === String(id) ? res.data : t))
      );
      return res.data;
    }
  } catch {
    // offline fallback
  }

  const current = getStored('tasks', initialTasks);
  const comment = {
    id: `c-${Date.now()}`,
    authorId: author?.id,
    authorName: author?.name || 'Team Member',
    authorRole: author?.role || 'employee',
    text,
    createdAt: new Date().toISOString()
  };
  const updated = current.map((t) =>
    String(t.id) === String(id)
      ? { ...t, comments: [...(t.comments || []), comment] }
      : t
  );
  setStored('tasks', updated);
  return updated.find((t) => String(t.id) === String(id));
};

export const deleteTaskApi = async (id) => {
  try {
    const res = await commonApi('DELETE', `${BASEURL}/tasks/${id}`, {});
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('tasks', initialTasks);
      const filtered = current.filter((t) => String(t.id) !== String(id));
      setStored('tasks', filtered);
      return true;
    }
    if (res && res.status >= 400) {
      throw new Error(res.data?.error || 'Failed to delete task');
    }
  } catch (e) {
    if (e.message && !e.isAxiosError) throw e;
    console.info('Backend offline, deleting task locally');
  }

  const current = getStored('tasks', initialTasks);
  const filtered = current.filter((t) => String(t.id) !== String(id));
  setStored('tasks', filtered);
  return true;
};

// ==================== CATEGORIES CRUD ====================
export const getCategoriesApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/categories`, '');
    if (res && res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
      setStored('categories', res.data);
      return res.data;
    }
  } catch {}
  return getStored('categories', initialCategories);
};

export const addCategoryApi = async (categoryData) => {
  const current = getStored('categories', initialCategories);
  const newCat = {
    ...categoryData,
    id: `cat-${Date.now()}`
  };

  try {
    const res = await commonApi('POST', `${BASEURL}/categories`, categoryData);
    if (res && res.status >= 200 && res.status < 300) {
      const updated = [...current, res.data];
      setStored('categories', updated);
      return res.data;
    }
  } catch {}

  const updated = [...current, newCat];
  setStored('categories', updated);
  return newCat;
};

export const deleteCategoryApi = async (id) => {
  try {
    const res = await commonApi('DELETE', `${BASEURL}/categories/${id}`, {});
    if (res && res.status >= 200 && res.status < 300) {
      const current = getStored('categories', initialCategories);
      setStored('categories', current.filter((c) => String(c.id) !== String(id)));
      return true;
    }
  } catch {}

  const current = getStored('categories', initialCategories);
  setStored('categories', current.filter((c) => String(c.id) !== String(id)));
  return true;
};

// ==================== NOTIFICATIONS ====================
export const getNotificationsApi = async () => {
  try {
    const res = await commonApi('GET', `${BASEURL}/notifications`, '');
    if (res && res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
      setStored('notifications', res.data);
      return res.data;
    }
  } catch {}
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
  } catch {}

  const updated = [newNotif, ...current];
  setStored('notifications', updated);
  return newNotif;
};

export const markNotificationReadApi = async (id) => {
  const current = getStored('notifications', []);
  const updated = current.map((n) => (String(n.id) === String(id) ? { ...n, read: true } : n));
  setStored('notifications', updated);
  try {
    await commonApi('PATCH', `${BASEURL}/notifications/${id}`, { read: true });
  } catch {}
  return updated;
};

export const markAllNotificationsReadApi = async () => {
  const updated = getStored('notifications', []).map((n) => ({ ...n, read: true }));
  setStored('notifications', updated);
  try {
    await commonApi('PATCH', `${BASEURL}/notifications/read-all`, {});
  } catch {}
  return updated;
};

export const clearNotificationsApi = async () => {
  setStored('notifications', []);
  try {
    await commonApi('DELETE', `${BASEURL}/notifications`, {});
  } catch {}
  return [];
};

export const resetToDemoData = () => {
  setStored('tasks', initialTasks);
  setStored('notifications', []);
  return initialTasks;
};
