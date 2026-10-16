import React from 'react';
import { decimalId } from '@/shared/lib/format';
import { Spinner } from '@/shared/components/ui/Spinner';
import { AhspComponent, AhspItemDetail } from '@/features/ahsp-search';

export interface ComponentBreakdownProps {
  detail?: AhspItemDetail | null;
  isLoading: boolean;
  error?: string | null;
}

export const ComponentBreakdown: React.FC<ComponentBreakdownProps> = ({
  detail,
  isLoading,
  error,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-2 text-xs text-[#64748B]">
        <Spinner size="sm" />
        <span>Memuat rincian koefisien AHSP...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-2 text-xs text-red-600">
        <span>{error}</span>
      </div>
    );
  }

  if (!detail || !detail.komponen || detail.komponen.length === 0) {
    return (
      <div className="py-2 text-xs text-[#64748B]">
        <span>Rincian koefisien tidak tersedia.</span>
      </div>
    );
  }

  // Format inline summary like storyboard:
  // "Rincian koefisien: Pekerja 0,2 OH · Tukang 0,1 OH · Semen Portland 7,776 kg · Pasir Pasang 0,023 m3"
  const formattedItems = detail.komponen.map((k: AhspComponent) => {
    return `${k.nama_komponen} ${decimalId(k.koefisien, 0, 4)} ${k.satuan}`;
  });

  return (
    <div className="py-2.5 px-3 bg-slate-50 border-t border-dashed border-slate-200 text-xs text-slate-700">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="font-semibold text-slate-900">Rincian koefisien:</span>
        <span>{formattedItems.join(' · ')}</span>
      </div>
      <div className="mt-1 text-[11px] text-[#64748B] italic">
        * Catatan: Harga dasar daerah belum tersedia
      </div>
    </div>
  );
};
