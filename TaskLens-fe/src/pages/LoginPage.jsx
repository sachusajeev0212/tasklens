import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  UserCheck,
  Mail,
  Lock,
  User,
  Briefcase,
  ArrowRight,
  Building2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login, register, demoLogin, authLoading, demoAccounts } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [department, setDepartment] = useState('Frontend');
  const [designation, setDesignation] = useState('Software Engineer');

  const redirectForRole = (user) => {
    if (user?.role === 'manager') {
      navigate('/manager', { replace: true });
    } else {
      navigate('/employee', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      const user = await login(email, password);
      if (user) redirectForRole(user);
    } else {
      const user = await register({ name, email, password, role, department, designation });
      if (user) redirectForRole(user);
    }
  };

  const handleQuickDemo = async (accountEmail, accountRole) => {
    const user = await demoLogin(accountEmail, accountRole);
    if (user) redirectForRole(user);
  };

  const quickProfiles =
    demoAccounts.length > 0
      ? demoAccounts.slice(0, 4)
      : [
          {
            id: 'demo-manager-1',
            name: 'Sarah Jenkins',
            email: 'manager@teamtask.dev',
            role: 'manager',
            designation: 'Engineering Manager'
          },
          {
            id: 'demo-emp-1',
            name: 'Alex Rivera',
            email: 'alex@teamtask.dev',
            role: 'employee',
            designation: 'Senior React Developer'
          },
          {
            id: 'demo-emp-2',
            name: 'Priya Nair',
            email: 'priya@teamtask.dev',
            role: 'employee',
            designation: 'Node.js & MongoDB Engineer'
          },
          {
            id: 'demo-emp-3',
            name: 'Marcus Chen',
            email: 'marcus@teamtask.dev',
            role: 'employee',
            designation: 'QA & Release Engineer'
          }
        ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0a162e] to-slate-900 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Info & Quick Demo Panel */}
        <div className="lg:col-span-6 bg-slate-900/70 backdrop-blur-md border border-slate-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight">TeamTask</h1>
                <p className="text-xs text-slate-400 font-medium">
                  Team Task Management System · TaskLens MERN
                </p>
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
              Role-Based Dashboards for Managers & Employees
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
              Managers assign tasks, manage team members, and track overdue deliverables.
              Employees view assigned tasks, inspect deadlines, update statuses, and track
              personal progress.
            </p>
          </div>

          <div className="mt-7 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
              1-Click Role Demo Access
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickProfiles.map((acc) => {
                const isMgr = acc.role === 'manager';
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={authLoading}
                    onClick={() => handleQuickDemo(acc.email, acc.role)}
                    className="text-left p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/70 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isMgr
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {isMgr ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <UserCheck className="w-3 h-3" />
                        )}
                        {acc.role}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="text-xs font-bold text-white">{acc.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {acc.designation || acc.email}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 pt-1">
              Default passwords: <code className="text-slate-200">Manager@123</code> /{' '}
              <code className="text-slate-200">Employee@123</code>
            </p>
          </div>
        </div>

        {/* Right Sign In / Register Card */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-center">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            {mode === 'login' ? 'Sign in to your workspace' : 'Register a new TeamTask account'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            {mode === 'login'
              ? 'Enter your credentials or pick a quick demo profile on the left.'
              : 'Choose your role as Manager or Employee to personalize your dashboard.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Jordan Taylor"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 pl-9 outline-none focus:border-blue-500"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Account Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Department
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="Frontend / Backend"
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 pl-9 outline-none focus:border-blue-500"
                      />
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Job Title
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="Software Engineer"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 pl-9 outline-none focus:border-blue-500"
                    />
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@teamtask.dev"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 pl-9 outline-none focus:border-blue-500"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 pl-9 outline-none focus:border-blue-500"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60 text-white rounded-xl font-bold text-xs shadow-lg shadow-blue-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <span>
                {authLoading
                  ? 'Authenticating...'
                  : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : 'Create Account & Continue'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
