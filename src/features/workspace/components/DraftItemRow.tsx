import React, { useEffect, useRef } from 'react';
import { X, Edit3 } from 'lucide-react';
import { MIN_QUERY_LENGTH, AhspCandidate } from '@/features/ahsp-search';
import { WorkItem, useProjectsStore } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface DraftItemRowProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
  itemIndex: number;
  displayNumber?: string;
  isGrouped?: boolean;
  searchCandidates?: AhspCandidate[];
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onSetManual: () => void;
}

export const DraftItemRow: React.FC<DraftItemRowProps> = ({
  projectId,
  categoryId,
  item,
  itemIndex,
  displayNumber,
  isGrouped = false,
  searchCandidates = [],
  onSelectCandidate,
  onSetManual,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const deleteItem = useProjectsStore((s) => s.deleteItem);
  const updateItem = useProjectsStore((s) => s.updateItem);

  const {
    setActiveDraft,
    updateDraftQuery,
    selectedCandidateIndex,
    setSelectedCandidateIndex,
  } = useWorkspaceUi();

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
    setActiveDraft(categoryId, item.id, item.uraian);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId, item.id, setActiveDraft]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    updateItem(projectId, categoryId, item.id, { uraian: val });
    updateDraftQuery(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      deleteItem(projectId, categoryId, item.id);
      setActiveDraft(null, null, '');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (searchCandidates.length > 0) {
        setSelectedCandidateIndex(
          Math.min(searchCandidates.length - 1, selectedCandidateIndex + 1)
        );
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (searchCandidates.length > 0) {
        setSelectedCandidateIndex(Math.max(0, selectedCandidateIndex - 1));
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchCandidates.length > 0 && searchCandidates[selectedCandidateIndex]) {
        onSelectCandidate(searchCandidates[selectedCandidateIndex]);
      } else if (item.uraian.trim().length > 0) {
        // Switch to manual mode if user hits enter without candidate
        onSetManual();
      }
    }
  };

  const handleCancel = () => {
    deleteItem(projectId, categoryId, item.id);
    setActiveDraft(null, null, '');
  };

  const charCount = item.uraian.trim().length;
  const isBelowMin = charCount < MIN_QUERY_LENGTH;

  return (
    <tr
      className={`border-b transition-colors ${
        isGrouped
          ? 'bg-amber-50/50 border-amber-200/80'
          : 'bg-amber-50/20 border-amber-200/60'
      }`}
    >
      <td className="py-2.5 px-2 text-xs font-semibold text-slate-500 text-center w-14 align-top pt-3 font-mono">
        {displayNumber || itemIndex + 1}
      </td>

      {/* Uraian Input Cell */}
      <td className="py-2 px-3 align-top min-w-[280px]">
        <div className="flex flex-col gap-1">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              aria-label="Uraian pekerjaan"
              placeholder="Ketik uraian pekerjaan"
              value={item.uraian}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="w-full h-9 pl-3 pr-8 text-sm font-medium bg-white border border-[#0E7490] rounded-md shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0E7490] text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={handleCancel}
              className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 rounded"
              title="Batalkan baris item"
              aria-label="Batalkan baris item"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Hint text */}
          <div className="flex items-center justify-between text-xs text-[#64748B] px-1">
            {isBelowMin ? (
              <span className="text-amber-800 font-medium">
                {charCount} / {MIN_QUERY_LENGTH} karakter · rekomendasi terbuka di {MIN_QUERY_LENGTH} karakter
              </span>
            ) : (
              <span className="text-teal-700 font-medium">
                Rekomendasi tampil di sidebar kanan
              </span>
            )}

            <button
              type="button"
              onClick={onSetManual}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0E7490] hover:underline"
            >
              <Edit3 className="w-3 h-3" />
              Isi manual
            </button>
          </div>
        </div>
      </td>

      {/* Satuan */}
      <td className="py-2.5 px-3 text-xs text-slate-400 text-center w-16 align-top pt-3">
        —
      </td>

      {/* Volume */}
      <td className="py-2.5 px-3 text-xs text-slate-400 text-right w-24 align-top pt-3">
        —
      </td>

      {/* Harga Satuan */}
      <td className="py-2.5 px-3 text-xs text-slate-400 text-right w-28 align-top pt-3">
        —
      </td>

      {/* Jumlah */}
      <td className="py-2.5 px-3 text-xs text-slate-400 text-right w-32 align-top pt-3">
        —
      </td>

      {/* Actions */}
      <td className="py-2.5 px-3 text-center w-12 align-top pt-2.5">
        <button
          type="button"
          onClick={handleCancel}
          className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 transition-colors"
          aria-label="Batalkan item"
          title="Batalkan"
        >
          <X className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};
