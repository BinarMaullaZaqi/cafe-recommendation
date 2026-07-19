import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import RecommendationDashboard from './pages/RecommendationDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Login from './pages/Login.jsx';
import { authAPI } from './services/api.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('customer'); // 'customer', 'admin', 'login'

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (userData.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('customer');
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
    setCurrentView('customer');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation Bar */}
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        currentView={currentView} 
        onViewChange={setCurrentView} 
      />

      {/* Main View Router */}
      <main className="flex-grow">
        {currentView === 'customer' && <RecommendationDashboard />}
        {currentView === 'admin' && user && user.role === 'admin' && <AdminDashboard />}
        {currentView === 'login' && <Login onLoginSuccess={handleLoginSuccess} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-850 bg-slate-950 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 SPK Rekomendasi Kafe Brebes-Tegal. Made with ❤️ for Developers.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Syarat & Ketentuan</span>
            <span className="hover:text-slate-300 cursor-pointer">Kebijakan Privasi</span>
            <span className="hover:text-slate-300 cursor-pointer">Hubungi Kami</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
