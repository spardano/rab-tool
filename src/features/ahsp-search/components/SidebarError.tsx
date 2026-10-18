import React from 'react';
import { AlertCircle, RefreshCw, Edit3 } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';

export interface SidebarErrorProps {
  onRetry: () => void;
}

export const SidebarError: React.FC<SidebarErrorProps> = ({
  onRetry,
}) => {
  return (
    <div
      className="p-4 bg-red-50 border border-red-200 rounded-lg text-left"
      role="alert"
    >
      <div className="flex items-start gap-2 text-red-700 mb-2">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <div className="text-sm font-semibold">
            Tidak dapat terhubung ke server pencarian
          </div>
          <div className="text-xs text-red-600 mt-1">
            Silakan periksa koneksi atau coba kembali beberapa saat lagi.
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 pt-2 border-t border-red-100">
        <Button
          size="sm"
          variant="outline"
          onClick={onRetry}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Coba lagi
        </Button>
      </div>
    </div>
  );
};
