import React from 'react';

export interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'code' | 'badge' | 'accent' | 'teal';
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    code: 'bg-slate-100 text-slate-900 font-mono font-bold text-xs px-2 py-0.5 border border-slate-300 rounded',
    badge: 'bg-amber-100 text-amber-900 border border-amber-300 font-medium',
    accent: 'bg-amber-500/15 text-amber-800 font-semibold border border-amber-300/60',
    teal: 'bg-teal-50 text-teal-800 border border-teal-200 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full whitespace-nowrap ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
