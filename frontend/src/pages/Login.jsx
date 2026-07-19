import React, { useState } from 'react';
import { authAPI } from '../services/api.js';
import { Lock, User, LogIn, AlertCircle } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authAPI.login(username, password);
      if (res.success) {
        onLoginSuccess(res.user);
      } else {
        setError(res.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Invalid username or password. (Hint: use "admin" and "admin123")');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="glass-panel rounded-2xl p-8 w-full max-w-md shadow-2xl relative border border-slate-800 animate-fade-in">
        
        {/* Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl -z-10"></div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white">Login Admin</h2>
          <p className="text-xs text-slate-400 mt-2">Masuk untuk mengelola data alternatif & bobot SPK.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-xl mb-6 flex items-start gap-2 animate-pulse">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                placeholder="admin"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-btn py-3 rounded-xl font-bold flex items-center justify-center gap-2 mt-6 shadow-lg shadow-amber-500/10"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-950"></div>
            ) : (
              <>
                <LogIn size={18} />
                Masuk
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-850 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Demo Account</p>
          <p className="text-xs text-slate-400 mt-1">Username: <span className="text-amber-500 font-mono">admin</span> | Password: <span className="text-amber-500 font-mono">admin123</span></p>
        </div>
      </div>
    </div>
  );
}
