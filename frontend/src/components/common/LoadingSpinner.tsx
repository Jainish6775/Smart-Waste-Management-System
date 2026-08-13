import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', label }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 gap-3">
      <div
        className={`animate-spin rounded-full border-slate-700 border-t-emerald-500 ${sizeClasses[size]}`}
      ></div>
      {label && <span className="text-xs text-slate-400 font-medium">{label}</span>}
    </div>
  );
};
