import React from 'react';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  className = '',
  label = 'Memuat...',
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`} role="status">
      <div
        className={`${sizeClasses[size]} border-slate-300 border-t-[#0E7490] rounded-full animate-spin`}
      />
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
};
