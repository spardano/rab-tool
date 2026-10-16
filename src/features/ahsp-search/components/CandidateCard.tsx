import React from 'react';
import { decimalId } from '@/shared/lib/format';
import { Chip } from '@/shared/components/ui/Chip';
import { Button } from '@/shared/components/ui/Button';
import { AhspCandidate } from '../api/schemas';
import { cleanDescription } from '../lib/cleanDescription';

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
  const cleanedTitle = cleanDescription(candidate.uraian);
  const formattedScore = decimalId(candidate.skor, 2, 2);

  return (
    <div
      className={`p-3.5 rounded-lg border transition-all text-left ${
        isSelected
          ? 'border-[#F5A623] bg-amber-50/40 ring-1 ring-[#F5A623]'
          : 'border-[#E2E8F0] bg-white hover:border-slate-300'
      }`}
      role="option"
      aria-selected={isSelected}
    >
      <div className="flex items-center justify-between mb-2">
        <Chip variant="code">{candidate.id}</Chip>
        <Button
          size="sm"
          variant={isSelected ? 'primary' : 'outline'}
          onClick={() => onSelect(candidate)}
          aria-label={`Pilih item ${candidate.id}`}
        >
          Pilih
        </Button>
      </div>

      <div className="text-sm font-bold text-slate-900 leading-snug mb-1.5">
        {cleanedTitle}
      </div>

      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <span className="font-medium text-slate-700">{candidate.satuan}</span>
        <span>·</span>
        <span>skor {formattedScore}</span>
      </div>
    </div>
  );
};
