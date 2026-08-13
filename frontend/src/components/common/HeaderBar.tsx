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
    <header className="glass-panel border-b border-slate-800 py-4 px-6 rounded-2xl mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-2xl font-extrabold text-white font-heading tracking-tight flex items-center gap-3">
          {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>

      {/* Quick Role Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mr-1">Switch Role:</span>
        {(['CITIZEN', 'ADMIN', 'DRIVER'] as UserRole[]).map((r) => (
          <button
            key={r}
            onClick={() => handleQuickRoleSwitch(r)}
            className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
              user?.role === r
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm shadow-emerald-900/40'
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
            }`}
          >
            {r}
          </button>
        ))}

        {/* User Info Capsule */}
        <div className="ml-2 pl-3 border-l border-slate-800 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-bold text-xs text-white">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-semibold text-white leading-tight">{user?.name}</div>
            <div className="text-[10px] text-emerald-400 font-mono">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
