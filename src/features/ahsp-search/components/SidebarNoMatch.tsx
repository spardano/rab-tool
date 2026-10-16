import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Edit3 } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { AhspCandidate } from '../api/schemas';
import { CandidateCard } from './CandidateCard';

export interface SidebarNoMatchProps {
  candidates: AhspCandidate[];
  onManualSelect: () => void;
  onSelectCandidate: (candidate: AhspCandidate) => void;
}

export const SidebarNoMatch: React.FC<SidebarNoMatchProps> = ({
  candidates,
  onManualSelect,
  onSelectCandidate,
}) => {
  const [showClosest, setShowClosest] = useState(false);

  return (
    <div className="flex flex-col gap-4 text-left">
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
        <p className="text-sm font-semibold text-slate-800 mb-1">
          Tidak ada yang cukup cocok
        </p>
        <p className="text-xs text-[#64748B] mb-3">
          Kata kunci belum menghasilkan standar AHSP dengan tingkat kecocokan tinggi.
        </p>
        <Button
          size="sm"
          variant="primary"
          onClick={onManualSelect}
          icon={<Edit3 className="w-3.5 h-3.5" />}
          className="w-full"
        >
          Isi manual
        </Button>
      </div>

      {candidates.length > 0 && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setShowClosest((prev) => !prev)}
            className="flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 px-1 border-b border-slate-200"
            aria-expanded={showClosest}
          >
            <span>Lihat kandidat terdekat ({candidates.length})</span>
            {showClosest ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showClosest && (
            <div className="flex flex-col gap-2.5 mt-1">
              {candidates.map((c) => (
                <CandidateCard
                  key={c.id}
                  candidate={c}
                  onSelect={onSelectCandidate}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
