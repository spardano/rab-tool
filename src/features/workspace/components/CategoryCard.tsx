import React, { useState } from 'react';
import { Plus, CheckSquare, FolderPlus, X, Layers } from 'lucide-react';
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
  const createItemGroup = useProjectsStore((s) => s.createItemGroup);
  const { setActiveDraft } = useWorkspaceUi();

  const letter = getCategoryLetter(categoryIndex);
  const items = category.items || [];
  const hasItems = items.length > 0;

  // Selection mode for grouping
  const [isSelectionMode, setIsSelectionMode] = useState<boolean>(false);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState<boolean>(false);
  const [groupNameInput, setGroupNameInput] = useState<string>('');

  const handleAddItem = () => {
    const newDraftId = addDraftItem(projectId, category.id);
    setActiveDraft(category.id, newDraftId, '');
  };

  const handleToggleSelectItem = (itemId: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    if (selectedItemIds.length === items.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(items.map((it) => it.id));
    }
  };

  const handleConfirmCreateGroup = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (selectedItemIds.length === 0) return;

    const finalName = groupNameInput.trim() || 'Grup Pekerjaan';
    createItemGroup(projectId, category.id, finalName, selectedItemIds);
    setIsCreateGroupModalOpen(false);
    setIsSelectionMode(false);
    setSelectedItemIds([]);
    setGroupNameInput('');
  };

  return (
    <>
      <Card padding="none" className="overflow-hidden border-[#E2E8F0] shadow-xs">
        {/* Category Card Header */}
        <div className="p-4 sm:px-6 bg-slate-50/90 border-b border-[#E2E8F0] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {letter}. {category.nama}
            </h2>
            <span className="text-xs text-[#64748B]">
              {items.length} item
              {category.groups && category.groups.length > 0 && (
                <span className="ml-1 text-teal-700 font-semibold">
                  · {category.groups.length} grup
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasItems && (
              <>
                {/* Tombol Kelompokkan (hanya muncul saat mode seleksi aktif dan ada >= 2 item dipilih) */}
                {isSelectionMode && selectedItemIds.length >= 2 && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setGroupNameInput('');
                      setIsCreateGroupModalOpen(true);
                    }}
                    icon={<FolderPlus className="w-3.5 h-3.5" />}
                    className="text-xs h-8 animate-in fade-in duration-150"
                  >
                    Kelompokkan ({selectedItemIds.length})
                  </Button>
                )}

                {/* Tombol Pilih Banyak / Selesai */}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsSelectionMode(!isSelectionMode);
                    setSelectedItemIds([]);
                  }}
                  icon={<CheckSquare className="w-3.5 h-3.5" />}
                  className={`text-xs h-8 ${
                    isSelectionMode
                      ? 'border-teal-500 text-teal-800 bg-teal-50/60 hover:bg-teal-100/60'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isSelectionMode ? 'Selesai Pilih' : 'Pilih Banyak'}
                </Button>

                {/* Tombol Pilih Semua / Batal Semua saat mode seleksi */}
                {isSelectionMode && (
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-xs text-teal-700 hover:text-teal-900 font-semibold underline px-1 py-1"
                  >
                    {selectedItemIds.length === items.length
                      ? 'Batal Semua'
                      : 'Pilih Semua'}
                  </button>
                )}
              </>
            )}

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
            isSelectionMode={isSelectionMode}
            selectedItemIds={selectedItemIds}
            onToggleSelectItem={handleToggleSelectItem}
          />
        ) : (
          <div className="py-12 px-4 text-center text-xs text-[#64748B] bg-white">
            Belum ada item. Tekan &ldquo;+ Tambah item&rdquo; untuk mencari dari AHSP.
          </div>
        )}
      </Card>

      {/* Modal Buat Grup (Group It) */}
      {isCreateGroupModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-group-title"
          onClick={() => setIsCreateGroupModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-600 border border-teal-200">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="create-group-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Kelompokkan Item Pekerjaan
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedItemIds.length} item terpilih akan disatukan dalam satu grup
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateGroupModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                aria-label="Tutup dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCreateGroup} className="space-y-4">
              <div>
                <label
                  htmlFor="group-name-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nama Grup / Sub-Pekerjaan
                </label>
                <input
                  id="group-name-input"
                  type="text"
                  autoFocus
                  required
                  value={groupNameInput}
                  onChange={(e) => setGroupNameInput(e.target.value)}
                  placeholder="Misal: Pekerjaan Kolom Lantai 1, Pondasi Telapak..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900"
                />
              </div>

              {/* Quick suggestion pills */}
              <div>
                <span className="text-[11px] text-slate-500 block mb-1.5 font-medium">
                  Saran Nama Populer:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Pekerjaan Kolom',
                    'Pekerjaan Balok',
                    'Pekerjaan Plat Lantai',
                    'Pondasi Telapak',
                    'Rangka Kuda-Kuda',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGroupNameInput(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 border border-slate-200 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setIsCreateGroupModalOpen(false)}
                  className="text-xs"
                >
                  Batal
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={!groupNameInput.trim()}
                  icon={<FolderPlus className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  Buat Grup
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
