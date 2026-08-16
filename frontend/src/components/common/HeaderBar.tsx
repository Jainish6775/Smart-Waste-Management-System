import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../context/ThemeContext';

interface HeaderBarProps {
  title: string;
  subtitle?: string;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ title, subtitle }) => {
  const { user } = useAuth();

  return (
    <header className="glass-panel border border-emerald-500/30 py-4.5 px-6 rounded-2xl mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-2xl relative overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-64 h-full bg-emerald-500/5 blur-2xl pointer-events-none"></div>

      {/* Title & Subtitle */}
      <div>
        <h1 className="text-2xl font-extrabold text-white font-heading tracking-tight flex items-center gap-3">
          {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-300 font-medium mt-1">{subtitle}</p>}
      </div>

      {/* Action Area with Theme Toggle & User Info Capsule */}
      <div className="flex items-center gap-3 relative z-10">
        <ThemeToggle />
        <div className="flex items-center gap-2 pl-2 border-l border-slate-700/60">
          <div className="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-bold text-xs text-white shadow-md shadow-emerald-950">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-extrabold text-white leading-tight">{user?.name}</div>
            <div className="text-[10px] text-emerald-400 font-mono font-bold">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
