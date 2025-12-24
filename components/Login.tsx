
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Hexagon, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [userId, setUserId] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [role, setRole] = useState<'ADMIN' | 'USER'>('ADMIN');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userId || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Simple validation for demo purposes
    // In a real app, this would hit an API
    let isAuthenticated = false;

    if (role === 'ADMIN') {
      if (userId.toLowerCase() === 'admin' && password === 'admin123') {
        isAuthenticated = true;
      } else {
        setError('Invalid Admin credentials. Use admin / admin123');
        return;
      }
    } else if (role === 'USER') {
      if (userId.toLowerCase() === 'user' && password === 'user123') {
        isAuthenticated = true;
      } else {
         setError('Invalid User credentials. Use user / user123');
         return;
      }
    }

    if (isAuthenticated) {
      login(userId, role);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden relative z-10">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-8 text-center">
          <div className="bg-white/20 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner border border-white/20">
            <Hexagon className="text-white h-8 w-8 fill-indigo-500 stroke-2" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Nexus ERP</h1>
          <p className="text-indigo-100">Construction Management System</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`py-2 px-4 rounded-lg border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                    role === 'ADMIN' 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Administrator
                </button>
                <button
                  type="button"
                  onClick={() => setRole('USER')}
                  className={`py-2 px-4 rounded-lg border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                    role === 'USER' 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Staff User
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <label htmlFor="userId" className="sr-only">User ID</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                  <UserIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="userId"
                  type="text"
                  required
                  autoComplete="username"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 text-sm relative z-10 shadow-sm transition-shadow"
                  placeholder="User ID"
                />
              </div>

              <div className="relative">
                <label htmlFor="password" className="sr-only">Password</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 text-sm relative z-10 shadow-sm transition-shadow"
                  placeholder="Password"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-100 animate-pulse">
                <p className="text-sm text-red-600 text-center font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign In <ArrowRight className="ml-2 h-4 w-4" />
            </button>
          </form>
          
          <div className="mt-6 text-center text-xs text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="font-semibold mb-2 text-slate-700">Demo Credentials</p>
            <div className="flex justify-center gap-6">
                <div className="text-left">
                    <p className="font-medium text-slate-900">Administrator</p>
                    <p>ID: <code className="bg-slate-200 px-1 rounded text-slate-700">admin</code></p>
                    <p>Pass: <code className="bg-slate-200 px-1 rounded text-slate-700">admin123</code></p>
                </div>
                <div className="w-px bg-slate-200"></div>
                <div className="text-left">
                    <p className="font-medium text-slate-900">Staff User</p>
                    <p>ID: <code className="bg-slate-200 px-1 rounded text-slate-700">user</code></p>
                    <p>Pass: <code className="bg-slate-200 px-1 rounded text-slate-700">user123</code></p>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
