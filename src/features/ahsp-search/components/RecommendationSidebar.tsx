import React, { useEffect, useState } from 'react';
import { X, Sparkles, BookOpen } from 'lucide-react';
import { AhspCandidate, AhspSearchResponse } from '../api/schemas';
import { SearchStatus } from '../types';
import { CandidateCard } from './CandidateCard';
import { SidebarError } from './SidebarError';
import { SidebarLoading } from './SidebarLoading';
import { SidebarNoMatch } from './SidebarNoMatch';
import { AllAhspItemsModal } from './AllAhspItemsModal';

export interface RecommendationSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  status: SearchStatus;
  data: AhspSearchResponse | null;
  onRetry: () => void;
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onManualSelect: () => void;
  selectedIndex?: number;
  setSelectedIndex?: (index: number) => void;
}

export const RecommendationSidebar: React.FC<RecommendationSidebarProps> = ({
  isOpen,
  onClose,
  query,
  status,
  data,
  onRetry,
  onSelectCandidate,
  onManualSelect,
  selectedIndex = 0,
  setSelectedIndex,
}) => {
  const [isAllModalOpen, setIsAllModalOpen] = useState<boolean>(false);

  // Ensure selectedIndex is in bounds
  useEffect(() => {
    if (data?.hasil && data.hasil.length > 0) {
      if (selectedIndex >= data.hasil.length) {
        setSelectedIndex?.(0);
      }
    }
  }, [data, selectedIndex, setSelectedIndex]);

  if (!isOpen) {
    return null;
  }

  const hasCandidates = data && data.hasil.length > 0;
  const isConfident = data?.ada_hasil_yakin ?? true;

  return (
    <aside
      className="w-80 sm:w-96 md:w-96 lg:w-[400px] xl:w-[420px] bg-white border-l border-[#E2E8F0] shadow-2xl md:shadow-none flex flex-col h-full shrink-0"
      aria-label="Sidebar Rekomendasi AHSP"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-slate-50/70 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Rekomendasi
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
              langsung
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors"
            aria-label="Tutup rekomendasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {query.trim() && (
          <div className="text-xs text-[#64748B] mt-1.5 truncate">
            untuk &ldquo;<span className="font-semibold text-slate-700">{query.trim()}</span>&rdquo;
          </div>
        )}
      </div>

      {/* Body content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Tombol Lihat Semua List AHSP */}
        <button
          type="button"
          onClick={() => setIsAllModalOpen(true)}
          className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-teal-800 bg-teal-50/90 hover:bg-teal-100/90 active:bg-teal-200/80 border border-teal-200/90 rounded-xl transition-all shadow-2xs group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-teal-100/80 text-teal-700 group-hover:bg-teal-200/80 transition-colors">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <span>Lihat Semua List AHSP</span>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-teal-200/60 text-teal-800">
            Katalog
          </span>
        </button>

        {status === 'loading' && <SidebarLoading />}

        {status === 'error' && (
          <SidebarError onRetry={onRetry} onManualSelect={onManualSelect} />
        )}

        {status === 'success' && data && !isConfident && (
          <SidebarNoMatch
            candidates={data.hasil}
            onManualSelect={onManualSelect}
            onSelectCandidate={onSelectCandidate}
          />
        )}

        {status === 'success' && hasCandidates && isConfident && (
          <div className="flex flex-col gap-2.5" role="listbox" aria-label="Daftar rekomendasi AHSP">
            {data.hasil.map((candidate, idx) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                isSelected={idx === selectedIndex}
                onSelect={onSelectCandidate}
              />
            ))}
          </div>
        )}

        {status === 'idle' && (
          <div className="py-12 px-4 text-center text-[#64748B]">
            <Sparkles className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-xs">
              Ketik minimal 5 karakter pada uraian pekerjaan untuk melihat rekomendasi AHSP otomatis.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3.5 border-t border-[#E2E8F0] bg-slate-50 text-xs text-[#64748B] shrink-0">
        <p className="mb-2 leading-relaxed">
          Pengguna memilih sendiri. Tidak ada yang cocok?{' '}
          <button
            type="button"
            onClick={onManualSelect}
            className="font-bold text-[#0E7490] hover:underline focus:outline-none"
          >
            Isi manual.
          </button>
        </p>
      </div>

      {/* Modal Semua List AHSP */}
      {isAllModalOpen && (
        <AllAhspItemsModal
          isOpen={isAllModalOpen}
          onClose={() => setIsAllModalOpen(false)}
          onSelectCandidate={(candidate) => {
            onSelectCandidate(candidate);
            setIsAllModalOpen(false);
          }}
          initialQuery={query}
        />
      )}
    </aside>
  );
};

