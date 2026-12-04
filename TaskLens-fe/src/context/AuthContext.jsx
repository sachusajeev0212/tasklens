import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { loginApi, registerApi, getDemoAccountsApi } from '../services/allApis';

const AUTH_STORAGE_KEY = 'teamtask_auth';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { user: null, token: null, mode: 'atlas' };
    } catch {
      return { user: null, token: null, mode: 'atlas' };
    }
  });
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    try {
      if (auth?.user && auth?.token) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Auth storage error:', e);
    }
  }, [auth]);

  useEffect(() => {
    getDemoAccountsApi().then(setDemoAccounts).catch(() => {});
  }, []);

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const result = await loginApi({ email, password });
      if (!result.ok) {
        toast.error(result.error || 'Sign in failed');
        return false;
      }
      setAuth({
        user: result.data.user,
        token: result.data.token,
        mode: result.mode || 'atlas'
      });
      toast.success(`Welcome back, ${result.data.user.name}!`);
      return result.data.user;
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (payload) => {
    setAuthLoading(true);
    try {
      const result = await registerApi(payload);
      if (!result.ok) {
        toast.error(result.error || 'Registration failed');
        return false;
      }
      setAuth({
        user: result.data.user,
        token: result.data.token,
        mode: result.mode || 'atlas'
      });
      toast.success(`Account created! Welcome, ${result.data.user.name}.`);
      return result.data.user;
    } finally {
      setAuthLoading(false);
    }
  };

  const demoLogin = async (email, role) => {
    const defaultPassword = role === 'manager' ? 'Manager@123' : 'Employee@123';
    return login(email, defaultPassword);
  };

  const logout = () => {
    setAuth({ user: null, token: null, mode: 'atlas' });
    localStorage.removeItem(AUTH_STORAGE_KEY);
    toast.info('Signed out of TeamTask');
  };

  const user = auth?.user || null;
  const isAuthenticated = Boolean(user && auth?.token);
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  return (
    <AuthContext.Provider
      value={{
        user,
        token: auth?.token || null,
        connectionMode: auth?.mode || 'atlas',
        isAuthenticated,
        isManager,
        isEmployee,
        authLoading,
        demoAccounts,
        login,
        register,
        demoLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
