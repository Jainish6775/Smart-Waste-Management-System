import React from 'react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface HeaderBarProps {
  title: string;
  subtitle?: string;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ title, subtitle }) => {
  const { user, login } = useAuth();

  // Quick Role Switcher for 3 core roles
  const handleQuickRoleSwitch = (role: UserRole) => {
    const roleUsers: Record<UserRole, { name: string; email: string }> = {
      CITIZEN: { name: 'Demo Citizen', email: 'citizen@nirvana.demo' },
      ADMIN: { name: 'Demo Admin', email: 'admin@nirvana.demo' },
      DRIVER: { name: 'Demo Driver', email: 'driver@nirvana.demo' },
    };

    const target = roleUsers[role];
    const demoUser = {
      id: `demo_${role.toLowerCase()}`,
      name: target.name,
      email: target.email,
      role: role,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    login('demo_token_' + role, demoUser);
  };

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

      {/* Quick Role Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2 relative z-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mr-1">Switch Role:</span>
        {(['CITIZEN', 'ADMIN', 'DRIVER'] as UserRole[]).map((r) => (
          <button
            key={r}
            onClick={() => handleQuickRoleSwitch(r)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              user?.role === r
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-md shadow-emerald-950/60 font-extrabold'
                : 'bg-[#030712]/80 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
            }`}
          >
            {r}
          </button>
        ))}

        {/* User Info Capsule */}
        <div className="ml-2 pl-3 border-l border-slate-800 flex items-center gap-2">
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
