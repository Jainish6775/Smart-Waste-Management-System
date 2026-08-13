import React from 'react';

type BadgeType = 'priority' | 'status' | 'category' | 'verification';

interface StatusBadgeProps {
  value: string;
  type?: BadgeType;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ value }) => {
  const getBadgeStyle = () => {
    const val = value.toUpperCase();
    
    // Priority / Severity
    if (val === 'CRITICAL') return 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse';
    if (val === 'HIGH') return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
    if (val === 'MEDIUM') return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    if (val === 'LOW') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';

    // Status
    if (val === 'RESOLVED' || val === 'VERIFIED') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (val === 'IN_PROGRESS' || val === 'EN_ROUTE' || val === 'COLLECTING') return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
    if (val === 'ASSIGNED' || val === 'PRIORITIZED') return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
    if (val === 'REPORTED' || val === 'PENDING') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    if (val === 'REJECTED' || val === 'FAILED') return 'bg-rose-500/20 text-rose-400 border-rose-500/30';

    return 'bg-slate-700/50 text-slate-300 border-slate-600';
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border tracking-wide uppercase ${getBadgeStyle()}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {value.replace(/_/g, ' ')}
    </span>
  );
};
