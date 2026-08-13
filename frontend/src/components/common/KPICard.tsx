import React from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: string;
  subtitle?: string;
  isDemo?: boolean;
  accentColor?: 'emerald' | 'amber' | 'rose' | 'sky' | 'purple' | 'indigo';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  subtitle,
  isDemo = true,
  accentColor = 'emerald',
}) => {
  const accentClasses = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    sky: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  };

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden transition-all duration-300 hover:border-slate-600 hover:shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border text-xl ${accentClasses[accentColor]}`}>
          {icon}
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <div className="text-3xl font-extrabold text-white tracking-tight">{value}</div>
        {change && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-800">
        <span className="text-xs text-slate-400">{subtitle || 'Updated live'}</span>
        {isDemo && <span className="demo-badge">DEMO DATA</span>}
      </div>
    </div>
  );
};
