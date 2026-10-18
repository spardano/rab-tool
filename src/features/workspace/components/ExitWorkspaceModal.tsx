import React from 'react';
import { Save, AlertCircle, X, Loader2, ArrowRight } from 'lucide-react';

export interface ExitWorkspaceModalProps {
  isOpen: boolean;
  isSaving: boolean;
  onSaveAndExit: () => Promise<void> | void;
  onDiscardAndExit: () => void;
  onClose: () => void;
}

export const ExitWorkspaceModal: React.FC<ExitWorkspaceModalProps> = ({
  isOpen,
  isSaving,
  onSaveAndExit,
  onDiscardAndExit,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-labelledby="exit-modal-title"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 id="exit-modal-title" className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                Simpan Perubahan?
              </h2>
              <p className="text-[11px] text-slate-500">
                Ada perubahan proyek yang belum tersimpan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors disabled:opacity-50"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Anda telah melakukan perubahan pada proyek ini. Jika Anda keluar tanpa menyimpan, perubahan terakhir tidak akan disimpan ke akun/cloud Anda.
          </p>

          <div className="flex flex-col gap-2 pt-2">
            {/* Primary: Simpan & Keluar */}
            <button
              type="button"
              onClick={onSaveAndExit}
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0E7490] hover:bg-[#0c627a] active:bg-[#084859] shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:ring-offset-2 disabled:opacity-75"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan & Keluar...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan & Keluar</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-70 ml-auto" />
                </>
              )}
            </button>

            {/* Secondary: Keluar Tanpa Menyimpan */}
            <button
              type="button"
              onClick={onDiscardAndExit}
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 active:bg-rose-100 border border-rose-200 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 disabled:opacity-50"
            >
              Keluar Tanpa Menyimpan
            </button>

            {/* Ghost: Batal */}
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

