import React from 'react';
import { Card } from '@/shared/components/ui/Card';
import { rupiah } from '@/shared/lib/format';
import { Project, projectTotals } from '@/features/projects';

export interface TotalsSummaryProps {
  project: Project;
}

export const TotalsSummary: React.FC<TotalsSummaryProps> = ({ project }) => {
  const totals = projectTotals(project);

  return (
    <Card padding="md" className="border-[#E2E8F0] shadow-xs bg-white">
      <div className="flex flex-col items-end gap-2 text-sm">
        <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-80 text-slate-700">
          <span className="font-semibold text-xs uppercase tracking-wider text-[#64748B]">
            Subtotal Keseluruhan
          </span>
          <span className="font-bold text-slate-900">
            {rupiah(totals.subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-80 text-slate-700">
          <span className="font-semibold text-xs uppercase tracking-wider text-[#64748B]">
            PPN {project.ppnPersen}%
          </span>
          <span className="font-bold text-slate-900">
            {rupiah(totals.ppnAmount)}
          </span>
        </div>

        <div className="h-px bg-slate-200 w-full sm:w-80 my-1" />

        <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-80">
          <span className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
            Total RAB
          </span>
          <span className="text-lg font-black text-slate-950">
            {rupiah(totals.totalRab)}
          </span>
        </div>
      </div>
    </Card>
  );
};
