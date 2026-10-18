import React from 'react';
import { X, Sparkles, User, Tag } from 'lucide-react';
import { AhspCandidate } from '@/features/ahsp-search';

export interface AhspNamingModalProps {
  isOpen: boolean;
  typedUraian: string;
  candidate: AhspCandidate | null;
  onChooseName: (chosenUraian: string) => void;
  onClose: () => void;
}

export const AhspNamingModal: React.FC<AhspNamingModalProps> = ({
  isOpen,
  typedUraian,
  candidate,
  onChooseName,
  onClose,
}) => {
  if (!isOpen || !candidate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-labelledby="modal-naming-title"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h2 id="modal-naming-title" className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                Pilih Nama Uraian Pekerjaan
              </h2>
              <p className="text-[11px] text-slate-500">
                Tentukan nama yang akan ditampilkan pada daftar RAB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
            title="Batal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body / Comparison Options */}
        <div className="p-4 sm:p-6 space-y-3.5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Nama yang Anda ketikkan berbeda dengan uraian standar katalog AHSP. Pilih opsi penamaan yang Anda inginkan:
          </p>

          {/* Option 1: Standar AHSP */}
          <div
            onClick={() => onChooseName(candidate.uraian)}
            className="border-2 border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 rounded-xl p-4 cursor-pointer transition-all group relative"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-100/70 text-teal-800 text-[10px] font-bold tracking-wide uppercase">
                  <Sparkles className="w-3 h-3 text-teal-600" />
                  Nama Standar Katalog AHSP
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-teal-900 leading-snug">
                  {candidate.uraian}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 text-[10px]">
                    {candidate.id}
                  </span>
                  <span>Satuan: <strong>{candidate.satuan}</strong></span>
                  {(candidate.divisi || candidate.kategori) && (
                    <span className="truncate max-w-[180px]">
                      {candidate.divisi || candidate.kategori}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="mt-1 px-3 py-1.5 bg-teal-600 group-hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shrink-0 shadow-2xs transition-colors"
              >
                Gunakan Ini
              </button>
            </div>
          </div>

          {/* Option 2: Nama Kustom Pengguna */}
          <div
            onClick={() => onChooseName(typedUraian)}
            className="border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 rounded-xl p-4 cursor-pointer transition-all group relative"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-100/70 text-indigo-800 text-[10px] font-bold tracking-wide uppercase">
                  <User className="w-3 h-3 text-indigo-600" />
                  Nama Ketikan Anda (Kustom)
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-indigo-900 leading-snug">
                  {typedUraian}
                </p>
                <p className="text-[11px] text-slate-500 pt-0.5">
                  Koefisien &amp; harga AHSP tetap terhubung. Nama asli dapat dilihat kembali di sidebar.
                </p>
              </div>

              <button
                type="button"
                className="mt-1 px-3 py-1.5 bg-indigo-600 group-hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 shadow-2xs transition-colors"
              >
                Pertahankan
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:px-6 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};
