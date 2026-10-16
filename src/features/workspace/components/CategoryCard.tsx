import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { AhspCandidate, AhspItemDetail } from '@/features/ahsp-search';
import {
  Category,
  getCategoryLetter,
  useProjectsStore,
} from '@/features/projects';
import { ItemsTable } from './ItemsTable';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface CategoryCardProps {
  projectId: string;
  category: Category;
  categoryIndex: number;
  searchCandidates?: AhspCandidate[];
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
  detailError?: string | null;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  projectId,
  category,
  categoryIndex,
  searchCandidates = [],
  onSelectCandidate,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail,
  detailError,
}) => {
  const addDraftItem = useProjectsStore((s) => s.addDraftItem);
  const deleteCategory = useProjectsStore((s) => s.deleteCategory);
  const { setActiveDraft } = useWorkspaceUi();

  const letter = getCategoryLetter(categoryIndex);
  const items = category.items || [];
  const hasItems = items.length > 0;

  const handleAddItem = () => {
    const newDraftId = addDraftItem(projectId, category.id);
    setActiveDraft(category.id, newDraftId, '');
  };

  return (
    <Card padding="none" className="overflow-hidden border-[#E2E8F0] shadow-xs">
      {/* Category Card Header */}
      <div className="p-4 sm:px-6 bg-slate-50/90 border-b border-[#E2E8F0] flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            {letter}. {category.nama}
          </h2>
          <span className="text-xs text-[#64748B]">
            {items.length} item
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={handleAddItem}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Tambah item
          </Button>

          <InlineConfirm
            iconOnly
            ariaLabel={`Hapus kategori ${category.nama}`}
            promptText="Hapus kategori?"
            onConfirm={() => deleteCategory(projectId, category.id)}
          />
        </div>
      </div>

      {/* Category Card Body */}
      {hasItems ? (
        <ItemsTable
          projectId={projectId}
          category={category}
          categoryLetter={letter}
          searchCandidates={searchCandidates}
          onSelectCandidate={onSelectCandidate}
          onFetchDetail={onFetchDetail}
          getCachedDetail={getCachedDetail}
          isLoadingDetail={isLoadingDetail}
          detailError={detailError}
        />
      ) : (
        <div className="py-12 px-4 text-center text-xs text-[#64748B] bg-white">
          Belum ada item. Tekan &ldquo;+ Tambah item&rdquo; untuk mencari dari AHSP.
        </div>
      )}
    </Card>
  );
};
