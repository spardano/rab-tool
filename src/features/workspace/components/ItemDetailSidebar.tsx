import React, { useEffect, useState } from 'react';
import {
  X,
  Calculator,
  ArrowLeft,
  Sparkles,
  Layers,
  Tag,
  Plus,
  RefreshCw,
  RotateCcw,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { Chip } from '@/shared/components/ui/Chip';
import { decimalId, rupiah } from '@/shared/lib/format';
import {
  AhspCandidate,
  AhspItemDetail,
  cleanDescription,
  searchAhsp,
} from '@/features/ahsp-search';
import { WorkItem, itemTotal, useProjectsStore } from '@/features/projects';
import { ItemPriceBreakdown } from './ItemPriceBreakdown';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface ItemDetailSidebarProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
}

export const ItemDetailSidebar: React.FC<ItemDetailSidebarProps> = ({
  projectId,
  categoryId,
  item,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail,
}) => {
  const { clearSelectedItem, openVolumeCalculator, selectItem } = useWorkspaceUi();
  const fillItemFromAhsp = useProjectsStore((s) => s.fillItemFromAhsp);
  const addDraftItem = useProjectsStore((s) => s.addDraftItem);
  const updateItem = useProjectsStore((s) => s.updateItem);
  const resetItemUraianToOriginal = useProjectsStore((s) => s.resetItemUraianToOriginal);

  // Detail state for coefficient breakdown
  const [detail, setDetail] = useState<AhspItemDetail | undefined>(
    item.ahspId ? getCachedDetail(item.ahspId) : undefined
  );

  // Recommendations state
  const [similarCandidates, setSimilarCandidates] = useState<AhspCandidate[]>([]);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);

  // Load item coefficient details
  useEffect(() => {
    if (item.ahspId) {
      const cached = getCachedDetail(item.ahspId);
      if (cached) {
        setDetail(cached);
      } else {
        void onFetchDetail(item.ahspId).then((res) => {
          if (res) setDetail(res);
        });
      }
    } else {
      setDetail(undefined);
    }
  }, [item.ahspId, getCachedDetail, onFetchDetail]);

  // Auto-fill item.hargaSatuan if null when detail is loaded
  useEffect(() => {
    if (detail && detail.komponen && detail.komponen.length > 0 && item.hargaSatuan === null) {
      let initialTotal = 0;
      for (const comp of detail.komponen) {
        const key = comp.kode_komponen || comp.nama_komponen || String(comp.urutan);
        const customPrice = item.customComponentPrices?.[key];
        const price =
          customPrice !== undefined
            ? customPrice
            : typeof comp.harga_satuan === 'number'
            ? comp.harga_satuan
            : 0;
        initialTotal += comp.koefisien * price;
      }
      const rounded = Math.round(initialTotal);
      if (rounded > 0) {
        updateItem(projectId, categoryId, item.id, { hargaSatuan: rounded });
      }
    }
  }, [detail, item.hargaSatuan, item.customComponentPrices, item.id, projectId, categoryId, updateItem]);

  // Load similar items based on item name
  useEffect(() => {
    let isCancelled = false;
    const query = cleanDescription(item.uraian).trim();

    if (query.length >= 3) {
      setIsLoadingSimilar(true);
      searchAhsp(query, 6)
        .then((res) => {
          if (!isCancelled) {
            // Exclude current item
            const filtered = (res.hasil || []).filter(
              (c) => c.id !== item.ahspId && c.uraian.toLowerCase() !== item.uraian.toLowerCase()
            );
            setSimilarCandidates(filtered.slice(0, 4));
          }
        })
        .catch(() => {
          if (!isCancelled) setSimilarCandidates([]);
        })
        .finally(() => {
          if (!isCancelled) setIsLoadingSimilar(false);
        });
    } else {
      setSimilarCandidates([]);
    }

    return () => {
      isCancelled = true;
    };
  }, [item.ahspId, item.uraian]);

  const handleAddAsNew = (candidate: AhspCandidate) => {
    const newDraftId = addDraftItem(projectId, categoryId);
    fillItemFromAhsp(projectId, categoryId, newDraftId, candidate);
    selectItem(categoryId, newDraftId);
  };

  const handleReplaceCurrent = (candidate: AhspCandidate) => {
    fillItemFromAhsp(projectId, categoryId, item.id, candidate);
  };

  const total = itemTotal(item);

  return (
    <aside
      className="w-80 sm:w-96 md:w-96 lg:w-[400px] xl:w-[420px] bg-white border-l border-[#E2E8F0] shadow-2xl md:shadow-none flex flex-col h-full shrink-0"
      aria-label="Sidebar Detail Item Pekerjaan"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-slate-50/70 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearSelectedItem}
            className="p-1 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-md transition-colors"
            title="Kembali ke Info Proyek"
            aria-label="Kembali ke Info Proyek"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight truncate">
            Detail Item Pekerjaan
          </h2>
        </div>

        <button
          type="button"
          onClick={clearSelectedItem}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors"
          aria-label="Tutup detail item"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Item Summary Card */}
        {(() => {
          const isCustomizedName = Boolean(
            item.uraianAsli &&
            item.uraianAsli.trim().toLowerCase() !== item.uraian.trim().toLowerCase()
          );

          return (
            <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/80 space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isCustomizedName && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-wide">
                        Nama Disesuaikan
                      </span>
                    )}
                    {item.ahspId && (
                      <Chip variant="code" className="text-xs shrink-0">
                        {item.ahspId}
                      </Chip>
                    )}
                  </div>
                </div>

                {/* Current Item Name in RAB */}
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Uraian di RAB
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.uraian}
                  </h3>
                </div>

                {/* Original AHSP Name if customized */}
                {isCustomizedName && item.uraianAsli && (
                  <div className="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200/70 text-xs space-y-1.5">
                    <div>
                      <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-wider block">
                        Uraian Asli Katalog AHSP:
                      </span>
                      <p className="text-xs text-slate-700 italic">
                        {item.uraianAsli}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => resetItemUraianToOriginal(projectId, categoryId, item.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 hover:text-amber-950 bg-white hover:bg-amber-100/70 px-2 py-1 rounded border border-amber-300 shadow-2xs transition-colors cursor-pointer"
                      title="Kembalikan nama uraian ke teks asli katalog AHSP"
                    >
                      <RotateCcw className="w-3 h-3 text-amber-700" />
                      <span>Kembalikan ke Nama Asli AHSP</span>
                    </button>
                  </div>
                )}
              </div>

              {/* AHSP Metadata Details (Divisi, Kategori, Referensi) */}
              {detail && (
                <div className="pt-2 border-t border-slate-200/60 space-y-1 text-xs text-slate-600">
                  {detail.divisi && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Divisi:</span>
                      <span className="font-medium text-slate-700 text-right truncate max-w-[200px]" title={detail.divisi}>
                        {detail.divisi}
                      </span>
                    </div>
                  )}
                  {detail.kategori && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Kategori:</span>
                      <span className="font-medium text-slate-700 text-right truncate max-w-[200px]" title={detail.kategori}>
                        {detail.kategori}
                      </span>
                    </div>
                  )}
                  {(detail.ref_permen || detail.sumber) && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Acuan Standar:</span>
                      <span className="font-medium text-teal-700 text-right truncate max-w-[200px]">
                        {detail.ref_permen || detail.sumber}
                      </span>
                    </div>
                  )}
                </div>
              )}

          {/* Pricing & Volume Grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/60 text-xs">
            <div>
              <span className="text-[11px] text-[#64748B] block">Volume</span>
              <span className="font-bold text-slate-900 text-sm">
                {item.volume !== null ? decimalId(item.volume, 0, 2) : '—'}{' '}
                <span className="text-xs font-normal text-slate-500">
                  {item.satuan || 'satuan'}
                </span>
              </span>
            </div>

            <div>
              <span className="text-[11px] text-[#64748B] block">Harga Satuan</span>
              <span className="font-semibold text-slate-900 text-sm">
                {item.hargaSatuan !== null ? rupiah(item.hargaSatuan) : '—'}
              </span>
            </div>
          </div>

          {/* Total Cost Display */}
          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Total Biaya:</span>
            <span className="text-base font-extrabold text-[#0E7490]">
              {rupiah(total)}
            </span>
          </div>

          {/* Action: Open Volume Calculator */}
          <div className="pt-1">
            <button
              type="button"
              onClick={openVolumeCalculator}
              className="w-full py-2.5 px-3 rounded-lg font-bold text-xs bg-[#0E7490] hover:bg-[#0c627c] text-white flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Kalkulator Volume (P × L × T)</span>
            </button>
          </div>
        </div>
          );
        })()}

        {/* Pricing Calculation Breakdown Section */}
        {item.ahspId && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                Penghitungan Harga Satuan
              </span>
              {detail?.sumber && (
                <span className="text-[10px] text-slate-400 truncate max-w-[150px]" title={detail.sumber}>
                  {detail.sumber}
                </span>
              )}
            </div>

            <ItemPriceBreakdown
              detail={detail}
              isLoading={Boolean(isLoadingDetail && !detail)}
              currentItemPrice={item.hargaSatuan}
              customComponentPrices={item.customComponentPrices}
              onUpdateComponentPrice={(compKey, newPrice, newTotal) => {
                const nextPrices = { ...(item.customComponentPrices || {}) };
                if (newPrice !== null) {
                  nextPrices[compKey] = newPrice;
                } else {
                  delete nextPrices[compKey];
                }
                updateItem(projectId, categoryId, item.id, {
                  customComponentPrices: nextPrices,
                  hargaSatuan: newTotal,
                });
              }}
            />
          </div>
        )}

        {/* Similar Items Recommendations */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Rekomendasi Item Mirip
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              Katalog AHSP
            </span>
          </div>

          {isLoadingSimilar ? (
            <div className="py-4 text-center text-xs text-slate-400">
              Mencari item serupa...
            </div>
          ) : similarCandidates.length > 0 ? (
            <div className="space-y-2.5">
              {similarCandidates.map((cand) => (
                <div
                  key={cand.id}
                  className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-teal-300 transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 leading-snug line-clamp-2">
                      {cand.uraian}
                    </span>
                    <Chip variant="code" className="text-[10px] shrink-0">
                      {cand.id}
                    </Chip>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Satuan: <strong className="text-slate-700">{cand.satuan}</strong></span>
                    {cand.kategori && (
                      <span className="truncate max-w-[140px] text-slate-400">
                        {cand.kategori}
                      </span>
                    )}
                  </div>

                  {/* Actions for Similar Item */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAddAsNew(cand)}
                      className="flex-1 py-1 px-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                      title="Tambah sebagai item baru ke kategori ini"
                    >
                      <Plus className="w-3 h-3" />
                      Tambah Baru
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReplaceCurrent(cand)}
                      className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-md text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                      title="Ganti item terpilih dengan item ini"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Ganti
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-4 px-3 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-400 text-center">
              Tidak ada item alternatif yang cocok untuk uraian ini.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
