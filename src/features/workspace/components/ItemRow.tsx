import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Chip } from '@/shared/components/ui/Chip';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { decimalId, parseDecimalId, rupiah } from '@/shared/lib/format';
import { AhspItemDetail } from '@/features/ahsp-search';
import { WorkItem, itemTotal, useProjectsStore } from '@/features/projects';
import { ComponentBreakdown } from './ComponentBreakdown';

export interface ItemRowProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
  itemIndex: number;
  autoFocusVolume?: boolean;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
  detailError?: string | null;
}

export const ItemRow: React.FC<ItemRowProps> = ({
  projectId,
  categoryId,
  item,
  itemIndex,
  autoFocusVolume = false,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail = false,
  detailError = null,
}) => {
  const updateItem = useProjectsStore((s) => s.updateItem);
  const deleteItem = useProjectsStore((s) => s.deleteItem);

  const volumeInputRef = useRef<HTMLInputElement>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Local text input states for smooth typing before blur/commit
  const [volumeStr, setVolumeStr] = useState(
    item.volume !== null ? decimalId(item.volume, 0, 2) : ''
  );
  const [hargaStr, setHargaStr] = useState(
    item.hargaSatuan !== null ? decimalId(item.hargaSatuan, 0, 0) : ''
  );

  useEffect(() => {
    setVolumeStr(item.volume !== null ? decimalId(item.volume, 0, 2) : '');
  }, [item.volume]);

  useEffect(() => {
    setHargaStr(item.hargaSatuan !== null ? decimalId(item.hargaSatuan, 0, 0) : '');
  }, [item.hargaSatuan]);

  useEffect(() => {
    if (autoFocusVolume && volumeInputRef.current) {
      volumeInputRef.current.focus();
      volumeInputRef.current.select();
    }
  }, [autoFocusVolume]);

  const handleVolumeBlur = () => {
    const parsed = parseDecimalId(volumeStr);
    updateItem(projectId, categoryId, item.id, { volume: parsed });
    if (parsed !== null) {
      setVolumeStr(decimalId(parsed, 0, 2));
    }
  };

  const handleHargaBlur = () => {
    const parsed = parseDecimalId(hargaStr);
    updateItem(projectId, categoryId, item.id, { hargaSatuan: parsed });
    if (parsed !== null) {
      setHargaStr(decimalId(parsed, 0, 0));
    }
  };

  const handleToggleDetail = async () => {
    const next = !showDetail;
    setShowDetail(next);
    if (next && item.ahspId) {
      await onFetchDetail(item.ahspId);
    }
  };

  const total = itemTotal(item);
  const detail = item.ahspId ? getCachedDetail(item.ahspId) : undefined;

  return (
    <>
      <tr className="border-b border-[#E2E8F0] hover:bg-slate-50/70 transition-colors">
        {/* No */}
        <td className="py-2.5 px-3 text-xs font-semibold text-slate-500 text-center w-12 align-middle">
          {itemIndex + 1}
        </td>

        {/* Uraian + Kode AHSP */}
        <td className="py-2.5 px-3 align-middle">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 leading-snug">
                {item.uraian}
              </span>
              {item.ahspId && (
                <Chip variant="code" className="text-[11px]">
                  {item.ahspId}
                </Chip>
              )}
            </div>

            {item.ahspId && (
              <div>
                <button
                  type="button"
                  onClick={handleToggleDetail}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E7490] hover:underline"
                  aria-expanded={showDetail}
                >
                  <span>{showDetail ? 'Sembunyikan koefisien' : 'Rincian koefisien'}</span>
                  {showDetail ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              </div>
            )}
          </div>
        </td>

        {/* Satuan */}
        <td className="py-2.5 px-3 text-xs font-medium text-slate-700 text-center w-16 align-middle">
          {item.satuan}
        </td>

        {/* Volume Input */}
        <td className="py-2 px-2 text-right w-24 align-middle">
          <input
            ref={volumeInputRef}
            type="text"
            inputMode="decimal"
            aria-label={`Volume untuk ${item.uraian}`}
            placeholder="0,00"
            value={volumeStr}
            onChange={(e) => setVolumeStr(e.target.value)}
            onBlur={handleVolumeBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleVolumeBlur();
            }}
            className="w-full h-8 px-2 text-xs font-semibold text-right bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
          />
        </td>

        {/* Harga Satuan Input */}
        <td className="py-2 px-2 text-right w-28 align-middle">
          <div className="relative flex items-center">
            <span className="absolute left-2 text-[10px] text-slate-400 select-none">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              aria-label={`Harga satuan untuk ${item.uraian}`}
              placeholder="0"
              value={hargaStr}
              onChange={(e) => setHargaStr(e.target.value)}
              onBlur={handleHargaBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleHargaBlur();
              }}
              className="w-full h-8 pl-6 pr-2 text-xs font-semibold text-right bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
            />
          </div>
        </td>

        {/* Jumlah */}
        <td className="py-2.5 px-3 text-xs font-bold text-slate-900 text-right w-32 align-middle">
          {rupiah(total)}
        </td>

        {/* Action: Delete */}
        <td className="py-2.5 px-3 text-center w-12 align-middle">
          <InlineConfirm
            iconOnly
            ariaLabel={`Hapus item ${item.uraian}`}
            promptText="Hapus?"
            onConfirm={() => deleteItem(projectId, categoryId, item.id)}
          />
        </td>
      </tr>

      {/* Expandable Coefficient Breakdown */}
      {showDetail && (
        <tr>
          <td colSpan={7} className="p-0">
            <ComponentBreakdown
              detail={detail}
              isLoading={isLoadingDetail}
              error={detailError}
            />
          </td>
        </tr>
      )}
    </>
  );
};
