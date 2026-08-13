import React, { useEffect, useRef, useState } from 'react';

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
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-950/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-950/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-rose-950/20',
    sky: 'bg-sky-500/10 text-sky-400 border-sky-500/30 shadow-sky-950/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-purple-950/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 shadow-indigo-950/20',
  };

  const trendGlowClasses = {
    emerald: 'shadow-emerald-500/20',
    amber: 'shadow-amber-500/20',
    rose: 'shadow-rose-500/20',
    sky: 'shadow-sky-500/20',
    purple: 'shadow-purple-500/20',
    indigo: 'shadow-indigo-500/20',
  };

  // Animated counter for numeric values
  const [displayValue, setDisplayValue] = useState<string | number>('');
  const valueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const numericVal = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.]/g, ''));
    const suffix = typeof value === 'string' ? String(value).replace(/[0-9.,]/g, '').trim() : '';

    if (!isNaN(numericVal) && numericVal > 0) {
      let start = 0;
      const end = numericVal;
      const duration = 800;
      const steps = 30;
      const increment = end / steps;
      const stepTime = duration / steps;

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          clearInterval(timer);
          setDisplayValue(value); // Set exact final value
        } else {
          const formatted = end >= 100
            ? Math.round(start).toLocaleString()
            : start.toFixed(1);
          setDisplayValue(suffix ? `${formatted} ${suffix}` : formatted);
        }
      }, stepTime);

      return () => clearInterval(timer);
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  return (
    <div className="glass-panel rounded-2xl p-5 relative overflow-hidden transition-all duration-300 hover:border-emerald-500/40 hover:-translate-y-1.5 hover:shadow-2xl group">
      {/* Ambient background glow on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500 rounded-2xl pointer-events-none"></div>

      <div className="flex items-center justify-between mb-3 relative z-10">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border text-xl group-hover:scale-115 group-hover:rotate-6 transition-all duration-300 animate-float ${accentClasses[accentColor]}`}>
          {icon}
        </div>
      </div>

      <div className="flex items-baseline justify-between relative z-10">
        <div ref={valueRef} className="text-3xl font-extrabold text-white tracking-tight font-heading animate-counter">
          {displayValue}
        </div>
        {change && (
          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shadow-md transition-all duration-300 group-hover:scale-110 ${
            isPositive
              ? `bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 ${trendGlowClasses[accentColor]}`
              : `bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-rose-500/20`
          }`}>
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-800/80 relative z-10">
        <span className="text-[11px] font-medium text-slate-400">{subtitle || 'Updated live'}</span>
        {isDemo && (
          <span className="demo-badge text-[9px] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            LIVE
          </span>
        )}
      </div>
    </div>
  );
};
