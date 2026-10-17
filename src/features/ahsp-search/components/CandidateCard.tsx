import React from 'react';
import { decimalId } from '@/shared/lib/format';
import { Chip } from '@/shared/components/ui/Chip';
import { Button } from '@/shared/components/ui/Button';
import { AhspCandidate } from '../api/schemas';

export interface CandidateCardProps {
  candidate: AhspCandidate;
  isSelected?: boolean;
  onSelect: (candidate: AhspCandidate) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  isSelected = false,
  onSelect,
}) => {
  const formattedScore = decimalId(candidate.skor, 2, 2);

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all text-left shadow-2xs ${
        isSelected
          ? 'border-teal-500 bg-teal-50/40 ring-1 ring-teal-500'
          : 'border-[#E2E8F0] bg-white hover:border-teal-300'
      }`}
      role="option"
      aria-selected={isSelected}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Chip variant="code">{candidate.id}</Chip>
          {candidate.tipe && (
            <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
              {candidate.tipe}
            </span>
          )}
        </div>
        <Button
          size="sm"
          variant={isSelected ? 'primary' : 'outline'}
          onClick={() => onSelect(candidate)}
          aria-label={`Pilih item ${candidate.id}`}
        >
          Pilih
        </Button>
      </div>

      {/* Official Full AHSP Description */}
      <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug mb-2">
        {candidate.uraian}
      </div>

      {/* Category / Division badge */}
      {candidate.kategori && (
        <div
          className="text-[11px] text-teal-800 bg-teal-50/80 px-2 py-0.5 rounded-md border border-teal-200/80 mb-2 truncate"
          title={`${candidate.divisi ? `${candidate.divisi} > ` : ''}${candidate.kategori}`}
        >
          <span className="font-medium text-teal-600 mr-1">Kategori:</span>
          {candidate.kategori}
        </div>
      )}

      {/* Metadata */}
      <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1 border-t border-slate-100">
        <span className="font-medium text-slate-700">
          Satuan: <strong className="text-slate-900">{candidate.satuan}</strong>
        </span>
        <span className="text-[10px] text-slate-400 font-mono">
          Skor: {formattedScore}
        </span>
      </div>
    </div>
  );
};
