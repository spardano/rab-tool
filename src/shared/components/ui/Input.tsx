import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  requiredMark?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, requiredMark, className = '', id, ...rest }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1 w-full text-left">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-slate-700">
            {label}
            {requiredMark && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`h-9 px-3 py-1.5 text-sm bg-white border rounded-md transition-colors text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:border-[#0E7490] disabled:bg-slate-100 disabled:text-slate-400 ${
            error ? 'border-red-500 focus:ring-red-400' : 'border-[#E2E8F0]'
          } ${className}`}
          {...rest}
        />
        {hint && !error && <span className="text-xs text-[#64748B]">{hint}</span>}
        {error && <span className="text-xs font-medium text-red-600">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
