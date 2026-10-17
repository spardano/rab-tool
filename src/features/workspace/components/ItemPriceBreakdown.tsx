import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  HardHat,
  Package,
  Wrench,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { decimalId, parseDecimalId, rupiah } from '@/shared/lib/format';
import { Spinner } from '@/shared/components/ui/Spinner';
import { AhspComponent, AhspItemDetail } from '@/features/ahsp-search';

export interface ItemPriceBreakdownProps {
  detail?: AhspItemDetail | null;
  isLoading: boolean;
  error?: string | null;
  currentItemPrice?: number | null;
  customComponentPrices?: Record<string, number>;
  onUpdateComponentPrice?: (
    componentKey: string,
    newPrice: number | null,
    newTotalItemPrice: number
  ) => void;
}

interface ComponentGroup {
  letter: string;
  title: string;
  icon: React.ReactNode;
  items: AhspComponent[];
  subtotal: number;
}

interface ComponentRowProps {
  component: AhspComponent;
  compKey: string;
  effectivePrice: number;
  isCustomized: boolean;
  onPriceChange: (newPrice: number | null) => void;
}

const ComponentRow: React.FC<ComponentRowProps> = ({
  component,
  compKey,
  effectivePrice,
  isCustomized,
  onPriceChange,
}) => {
  const [priceStr, setPriceStr] = useState(() =>
    effectivePrice > 0 ? decimalId(effectivePrice, 0, 0) : ''
  );

  useEffect(() => {
    setPriceStr(effectivePrice > 0 ? decimalId(effectivePrice, 0, 0) : '');
  }, [effectivePrice]);

  const handleCommit = () => {
    const parsed = parseDecimalId(priceStr);
    onPriceChange(parsed);
    if (parsed !== null && parsed > 0) {
      setPriceStr(decimalId(parsed, 0, 0));
    } else {
      setPriceStr('');
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPriceChange(null);
  };

  const cost = component.koefisien * effectivePrice;
  const isUnmatched =
    !isCustomized &&
    (component.perlu_cek ||
      component.harga_satuan === null ||
      component.harga_satuan === undefined ||
      component.status_pencocokan === 'Unmatched');
  const status = component.status_pencocokan || '';

  const renderStatusBadge = () => {
    if (isCustomized) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
          ✏️ Diedit Manual
        </span>
      );
    }

    if (isUnmatched) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-300">
          <AlertTriangle className="w-2.5 h-2.5 text-amber-600 shrink-0" />
          Perlu Dicek (Harga Kosong)
        </span>
      );
    }

    if (status.toLowerCase().includes('fuzzy')) {
      return (
        <span
          className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-800 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-200 truncate max-w-[180px]"
          title={
            component.nama_shs_cocok
              ? `Cocok dengan: ${component.nama_shs_cocok}`
              : 'Pencocokan kemiripan nama'
          }
        >
          <HelpCircle className="w-2.5 h-2.5 text-yellow-600 shrink-0" />
          Fuzzy: {component.nama_shs_cocok || 'Kemiripan'}
        </span>
      );
    }

    if (status) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
          {status}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
        Sesuai SHS
      </span>
    );
  };

  return (
    <div className="p-2.5 space-y-2 text-xs hover:bg-slate-50/70 transition-colors">
      {/* Top: Name & Matching Badge */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0 flex-1">
          <span className="font-semibold text-slate-900 leading-snug block">
            {component.nama_komponen}
          </span>
          {component.kode_komponen && (
            <span className="text-[10px] font-mono text-slate-400">
              [{component.kode_komponen}]
            </span>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-1.5">
          {renderStatusBadge()}
          {isCustomized && (
            <button
              type="button"
              onClick={handleReset}
              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
              title="Kembalikan ke harga standar SHS"
              aria-label="Kembalikan ke harga standar SHS"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Inputs & Calculation Grid */}
      <div className="bg-slate-50/80 rounded-lg p-2 border border-slate-200/70 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          {/* Koefisien */}
          <div className="text-[11px] text-slate-600">
            <span className="font-mono font-medium text-slate-800">
              {decimalId(component.koefisien, 0, 4)} {component.satuan}
            </span>
            <span className="mx-1 text-slate-400">×</span>
          </div>

          {/* Editable Unit Price Input */}
          <div className="relative flex items-center flex-1 max-w-[140px]">
            <span className="absolute left-2 text-[10px] font-bold text-slate-400 select-none">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              aria-label={`Harga satuan ${component.nama_komponen}`}
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              onBlur={handleCommit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCommit();
              }}
              className={`w-full h-7 pl-6 pr-1.5 text-xs font-semibold text-right rounded border transition-colors ${
                isCustomized
                  ? 'border-blue-400 bg-blue-50/30 text-blue-900 focus:ring-1 focus:ring-blue-500'
                  : 'border-slate-300 bg-white text-slate-900 focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490]'
              }`}
            />
          </div>
        </div>

        {/* Total Cost for this component */}
        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60 font-mono">
          <span className="text-slate-500 text-[10px]">Subtotal Biaya:</span>
          <span className="font-bold text-slate-900 text-xs">
            {effectivePrice > 0 ? rupiah(Math.round(cost)) : 'Rp 0'}
          </span>
        </div>
      </div>
    </div>
  );
};

export const ItemPriceBreakdown: React.FC<ItemPriceBreakdownProps> = ({
  detail,
  isLoading,
  error,
  currentItemPrice,
  customComponentPrices = {},
  onUpdateComponentPrice,
}) => {
  if (isLoading) {
    return (
      <div className="py-6 px-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center gap-2.5 text-xs text-slate-500">
        <Spinner size="sm" />
        <span>Memuat data penghitungan harga satuan...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!detail || !detail.komponen || detail.komponen.length === 0) {
    return (
      <div className="py-5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 text-center">
        Data rincian koefisien dan harga satuan tidak tersedia untuk standar ini.
      </div>
    );
  }

  const getCompKey = (k: AhspComponent) =>
    k.kode_komponen || k.nama_komponen || String(k.urutan);

  const getEffectivePrice = (k: AhspComponent): number => {
    const key = getCompKey(k);
    if (customComponentPrices[key] !== undefined) {
      return customComponentPrices[key];
    }
    return typeof k.harga_satuan === 'number' ? k.harga_satuan : 0;
  };

  // Group components by type (Tenaga Kerja, Bahan, Alat)
  const tenagaItems = detail.komponen.filter((k) => k.jenis === 'tenaga_kerja');
  const bahanItems = detail.komponen.filter((k) => k.jenis === 'bahan');
  const alatItems = detail.komponen.filter((k) => k.jenis === 'alat');
  const otherItems = detail.komponen.filter(
    (k) => !['tenaga_kerja', 'bahan', 'alat'].includes(k.jenis)
  );

  const calcSubtotal = (items: AhspComponent[]): number => {
    return items.reduce((sum, item) => {
      const price = getEffectivePrice(item);
      return sum + item.koefisien * price;
    }, 0);
  };

  const groups: ComponentGroup[] = [];
  if (tenagaItems.length > 0) {
    groups.push({
      letter: 'A',
      title: 'Tenaga Kerja',
      icon: <HardHat className="w-4 h-4 text-amber-600" />,
      items: tenagaItems,
      subtotal: calcSubtotal(tenagaItems),
    });
  }
  if (bahanItems.length > 0) {
    groups.push({
      letter: String.fromCharCode(65 + groups.length),
      title: 'Bahan',
      icon: <Package className="w-4 h-4 text-emerald-600" />,
      items: bahanItems,
      subtotal: calcSubtotal(bahanItems),
    });
  }
  if (alatItems.length > 0) {
    groups.push({
      letter: String.fromCharCode(65 + groups.length),
      title: 'Peralatan',
      icon: <Wrench className="w-4 h-4 text-blue-600" />,
      items: alatItems,
      subtotal: calcSubtotal(alatItems),
    });
  }
  if (otherItems.length > 0) {
    groups.push({
      letter: String.fromCharCode(65 + groups.length),
      title: 'Lain-lain',
      icon: <Settings className="w-4 h-4 text-slate-600" />,
      items: otherItems,
      subtotal: calcSubtotal(otherItems),
    });
  }

  const grandTotal = groups.reduce((acc, g) => acc + g.subtotal, 0);
  const roundedGrandTotal = Math.round(grandTotal);

  // Check if any item has missing price or needs check
  const hasIncompletePrices = detail.komponen.some((k) => {
    const key = getCompKey(k);
    const hasCustom = customComponentPrices[key] !== undefined;
    if (hasCustom) return false;
    return k.perlu_cek || k.harga_satuan === null || k.harga_satuan === undefined;
  });

  const handleComponentPriceChange = (
    targetComponent: AhspComponent,
    newPrice: number | null
  ) => {
    const targetKey = getCompKey(targetComponent);

    // Calculate the new grand total with this updated price
    let nextTotal = 0;
    for (const comp of detail.komponen) {
      const key = getCompKey(comp);
      let price = getEffectivePrice(comp);
      if (key === targetKey) {
        if (newPrice !== null) {
          price = newPrice;
        } else {
          price = typeof comp.harga_satuan === 'number' ? comp.harga_satuan : 0;
        }
      }
      nextTotal += comp.koefisien * price;
    }

    onUpdateComponentPrice?.(targetKey, newPrice, Math.round(nextTotal));
  };

  return (
    <div className="space-y-3.5">
      {/* Warning banner if incomplete */}
      {hasIncompletePrices && (
        <div className="p-2.5 bg-amber-50/90 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-snug">
            <span className="font-bold block">
              Perhatian: Ada harga yang belum lengkap
            </span>
            <span className="text-[11px] text-amber-800">
              Komponen bertanda kuning/merah belum memiliki harga SHS resmi. Anda
              dapat langsung mengetikkan harga satuan di kolom input komponen.
            </span>
          </div>
        </div>
      )}

      {/* Grouped Breakdown Tables */}
      <div className="space-y-3">
        {groups.map((group) => (
          <div
            key={group.letter}
            className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs"
          >
            {/* Group Header with Icon */}
            <div className="py-2 px-3 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-800">
              <div className="flex items-center gap-2">
                {group.icon}
                <span>
                  {group.letter}. {group.title}
                </span>
              </div>
              <span className="text-teal-900 font-mono text-[11px] font-extrabold">
                {rupiah(Math.round(group.subtotal))}
              </span>
            </div>

            {/* Components List */}
            <div className="divide-y divide-slate-100">
              {group.items.map((k) => {
                const compKey = getCompKey(k);
                const effectivePrice = getEffectivePrice(k);
                const isCustomized =
                  customComponentPrices[compKey] !== undefined &&
                  customComponentPrices[compKey] !== k.harga_satuan;

                return (
                  <ComponentRow
                    key={compKey}
                    component={k}
                    compKey={compKey}
                    effectivePrice={effectivePrice}
                    isCustomized={isCustomized}
                    onPriceChange={(newPrice) =>
                      handleComponentPriceChange(k, newPrice)
                    }
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Grand Total Calculation Summary */}
      <div className="p-3 bg-gradient-to-br from-slate-900 to-teal-950 rounded-xl text-white shadow-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-teal-200 font-semibold">
            Total Harga Satuan Pekerjaan (A + B + C):
          </span>
          <span className="text-base font-extrabold text-teal-300 tracking-tight">
            {rupiah(roundedGrandTotal)}
          </span>
        </div>
        <p className="text-[10px] text-teal-200/70">
          * Nilai total otomatis terhubung dan memperbarui harga satuan item di
          tabel RAB secara langsung.
        </p>
      </div>
    </div>
  );
};
