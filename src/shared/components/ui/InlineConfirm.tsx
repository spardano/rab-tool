import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

export interface InlineConfirmProps {
  onConfirm: () => void;
  promptText?: string;
  confirmText?: string;
  cancelText?: string;
  triggerText?: string;
  triggerIcon?: React.ReactNode;
  iconOnly?: boolean;
  ariaLabel?: string;
  size?: 'sm' | 'md';
}

export const InlineConfirm: React.FC<InlineConfirmProps> = ({
  onConfirm,
  promptText = 'Yakin hapus?',
  confirmText = 'Hapus',
  cancelText = 'Batal',
  triggerText = 'Hapus',
  triggerIcon,
  iconOnly = false,
  ariaLabel = 'Hapus',
  size = 'sm',
}) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirming(false);
    onConfirm();
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirming(false);
  };

  const handleTrigger = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirming(true);
  };

  if (isConfirming) {
    return (
      <div
        className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 px-2 py-1 rounded text-xs animate-in fade-in"
        role="alert"
        aria-live="polite"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-red-800 font-medium">{promptText}</span>
        <button
          type="button"
          onClick={handleConfirm}
          className="px-2 py-0.5 font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-400"
          aria-label={confirmText}
        >
          {confirmText}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="px-2 py-0.5 font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
          aria-label={cancelText}
        >
          {cancelText}
        </button>
      </div>
    );
  }

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={handleTrigger}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 transition-colors focus:outline-none focus:ring-1 focus:ring-red-400"
      >
        {triggerIcon || <Trash2 className="w-4 h-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleTrigger}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 font-medium rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-400 ${
        size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'
      }`}
    >
      {triggerIcon || <Trash2 className="w-3.5 h-3.5" />}
      <span>{triggerText}</span>
    </button>
  );
};
