import React from 'react';

type BadgeType = 'priority' | 'status' | 'category' | 'verification' | 'severity';

interface StatusBadgeProps {
  value: string | undefined | null;
  type?: BadgeType;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ value }) => {
  const safeValue = String(value ?? 'UNKNOWN').trim();

  const getBadgeStyle = () => {
    const val = safeValue.toUpperCase();

    // Priority / Severity / Risk Level
    if (val.includes('CRITICAL')) return 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-extrabold shadow-sm shadow-rose-950 animate-pulse';
    if (val.includes('HIGH')) return 'bg-rose-500/20 text-rose-400 border-rose-500/40 font-extrabold shadow-sm shadow-rose-950';
    if (val.includes('MEDIUM')) return 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold';
    if (val.includes('LOW')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 font-bold';

    // Status
    if (val === 'RESOLVED' || val === 'VERIFIED') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-extrabold shadow-sm shadow-emerald-950';
    if (val === 'IN_PROGRESS' || val === 'EN_ROUTE' || val === 'COLLECTING') return 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-extrabold shadow-sm shadow-sky-950';
    if (val === 'ASSIGNED' || val === 'PRIORITIZED') return 'bg-teal-500/20 text-teal-300 border-teal-500/40 font-bold';
    if (val === 'REPORTED' || val === 'PENDING') return 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold';
    if (val === 'REJECTED' || val === 'FAILED') return 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold';

    return 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 font-bold';
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-md border tracking-wide uppercase ${getBadgeStyle()}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {safeValue.replace(/_/g, ' ')}
    </span>
  );
};
