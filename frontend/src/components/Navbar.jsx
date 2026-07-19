import React from 'react';
import { Coffee, Settings, LogOut, LogIn, MapPin } from 'lucide-react';

export default function Navbar({ user, onLogout, currentView, onViewChange }) {
  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onViewChange('customer')}
        >
          <div className="bg-gradient-to-tr from-amber-500 to-orange-500 p-2 rounded-xl text-slate-950 group-hover:rotate-12 transition-transform duration-300">
            <Coffee size={24} />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              Rekomendasi <span className="text-amber-500">Cafe</span>
              <span className="text-xs font-bold text-amber-500 px-2 py-0.5 bg-amber-500/10 rounded-full border border-amber-500/20">
                Brebes-Tegal
              </span>
            </h1>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => onViewChange('customer')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
              currentView === 'customer'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <MapPin size={16} />
            Rekomendasi Cafe
          </button>

          {user && user.role === 'admin' && (
            <button
              onClick={() => onViewChange('admin')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
                currentView === 'admin'
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Settings size={16} />
              Dashboard Admin
            </button>
          )}

          <div className="h-6 w-px bg-slate-800"></div>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-white">{user.username}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
              </div>
              <button
                onClick={onLogout}
                className="bg-slate-800 hover:bg-red-500/10 hover:text-red-400 text-slate-300 p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center border border-slate-700 hover:border-red-500/20"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onViewChange('login')}
              className="bg-slate-800 hover:bg-slate-750 text-white hover:text-amber-400 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border border-slate-700"
            >
              <LogIn size={16} />
              Login Admin
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}