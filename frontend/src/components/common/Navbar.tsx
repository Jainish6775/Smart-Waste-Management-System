import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../context/ThemeContext';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'CITIZEN': return '/citizen/dashboard';
      case 'ADMIN': return '/admin/dashboard';
      case 'DRIVER': return '/driver/dashboard';
      default: return '/login';
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0b0f19]/90 border-b border-emerald-950/60 backdrop-blur-md shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform text-white">
              🌿
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white font-heading">
                NIRVANA
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                Smart Waste Platform
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-300">
            <a href="#innovations" className="hover:text-emerald-400 transition-colors">Innovations</a>
            <a href="#city-status" className="hover:text-emerald-400 transition-colors">City Status</a>
            <a href="#architecture" className="hover:text-emerald-400 transition-colors">Architecture</a>
          </div>

          {/* Action CTAs & Theme Toggle */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md shadow-emerald-950/50 transition-all flex items-center gap-2"
                >
                  <span>Go to Dashboard</span>
                  <span>→</span>
                </Link>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 rounded-xl shadow-lg shadow-emerald-950/50 transition-all transform hover:-translate-y-0.5"
                >
                  Report Waste
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
