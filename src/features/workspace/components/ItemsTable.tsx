import React, { useState } from 'react';
import { rupiah } from '@/shared/lib/format';
import { AhspCandidate, AhspItemDetail } from '@/features/ahsp-search';
import { Category, categoryTotal, useProjectsStore } from '@/features/projects';
import { DraftItemRow } from './DraftItemRow';
import { ItemRow } from './ItemRow';
import { ManualItemRow } from './ManualItemRow';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface ItemsTableProps {
  projectId: string;
  category: Category;
  categoryLetter: string;
  searchCandidates?: AhspCandidate[];
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
  detailError?: string | null;
}

export const ItemsTable: React.FC<ItemsTableProps> = ({
  projectId,
  category,
  categoryLetter,
  searchCandidates = [],
  onSelectCandidate,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail,
  detailError,
}) => {
  const setItemManual = useProjectsStore((s) => s.setItemManual);
  const { activeDraftId, setActiveDraft, closeSidebar } = useWorkspaceUi();
  const [justFilledItemId, setJustFilledItemId] = useState<string | null>(null);

  const handleSelectCandidateForRow = (itemId: string, candidate: AhspCandidate) => {
    onSelectCandidate(candidate);
    setJustFilledItemId(itemId);
    closeSidebar();
  };

  const handleSetManualForRow = (itemId: string) => {
    setItemManual(projectId, category.id, itemId);
    setActiveDraft(null, null, '');
    closeSidebar();
  };

  const subtotal = categoryTotal(category);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse" aria-label={`Tabel rincian ${category.nama}`}>
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-[11px] font-bold uppercase text-[#64748B] tracking-wider select-none">
            <th scope="col" className="py-2.5 px-3 text-center w-12">
              No
            </th>
            <th scope="col" className="py-2.5 px-3">
              Uraian (kode AHSP)
            </th>
            <th scope="col" className="py-2.5 px-3 text-center w-16">
              Sat.
            </th>
            <th scope="col" className="py-2.5 px-3 text-right w-24">
              Volume
            </th>
            <th scope="col" className="py-2.5 px-3 text-right w-28">
              Harga sat.
            </th>
            <th scope="col" className="py-2.5 px-3 text-right w-32">
              Jumlah
            </th>
            <th scope="col" className="py-2.5 px-3 text-center w-12">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0] bg-white">
          {category.items.map((item, idx) => {
            if (item.status === 'draft') {
              return (
                <DraftItemRow
                  key={item.id}
                  projectId={projectId}
                  categoryId={category.id}
                  item={item}
                  itemIndex={idx}
                  searchCandidates={
                    activeDraftId === item.id ? searchCandidates : []
                  }
                  onSelectCandidate={(candidate) =>
                    handleSelectCandidateForRow(item.id, candidate)
                  }
                  onSetManual={() => handleSetManualForRow(item.id)}
                />
              );
            }

            if (item.manual) {
              return (
                <ManualItemRow
                  key={item.id}
                  projectId={projectId}
                  categoryId={category.id}
                  item={item}
                  itemIndex={idx}
                />
              );
            }

            return (
              <ItemRow
                key={item.id}
                projectId={projectId}
                categoryId={category.id}
                item={item}
                itemIndex={idx}
                autoFocusVolume={justFilledItemId === item.id}
                onFetchDetail={onFetchDetail}
                getCachedDetail={getCachedDetail}
                isLoadingDetail={isLoadingDetail}
                detailError={detailError}
              />
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-slate-50/50 border-t border-[#E2E8F0]">
            <td colSpan={5} className="py-2.5 px-4 text-xs font-bold text-slate-700 text-right">
              Subtotal {categoryLetter}
            </td>
            <td className="py-2.5 px-3 text-xs font-extrabold text-slate-900 text-right">
              {rupiah(subtotal)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
};
