import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import ManagerDashboard from './pages/ManagerDashboard';
import TeamManagementPage from './pages/TeamManagementPage';
import AnalyticsPage from './pages/AnalyticsPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import EmployeeProgressPage from './pages/EmployeeProgressPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const RoleRoute = ({ allowedRole, children }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'manager' ? '/manager' : '/employee'} replace />;
  }
  return children;
};

const RoleHomeRedirect = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={user?.role === 'manager' ? '/manager' : '/employee'} replace />;
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <RoleHomeRedirect /> : <LoginPage />}
      />

      <Route path="/" element={<RoleHomeRedirect />} />

      {/* Manager Routes */}
      <Route
        path="/manager"
        element={
          <RoleRoute allowedRole="manager">
            <Layout
              title="Manager Dashboard"
              subtitle="Create, assign, and monitor team tasks across all statuses"
            />
          </RoleRoute>
        }
      >
        <Route index element={<ManagerDashboard />} />
        <Route path="team" element={<TeamManagementPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>

      {/* Employee Routes */}
      <Route
        path="/employee"
        element={
          <RoleRoute allowedRole="employee">
            <Layout
              title="Employee Dashboard"
              subtitle="View assigned tasks, check deadlines, and update progress"
            />
          </RoleRoute>
        }
      >
        <Route index element={<EmployeeDashboard />} />
        <Route path="progress" element={<EmployeeProgressPage />} />
      </Route>

      <Route path="*" element={<ProtectedRoute><RoleHomeRedirect /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TaskProvider>
          <AppRoutes />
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
        </TaskProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
