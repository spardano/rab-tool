import React, { useState } from 'react';
import { Folder, Plus, Edit2, Check, X, GripVertical } from 'lucide-react';
import { rupiah } from '@/shared/lib/format';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { AhspCandidate, AhspItemDetail } from '@/features/ahsp-search';
import {
  Category,
  WorkItem,
  categoryTotal,
  itemTotal,
  useProjectsStore,
} from '@/features/projects';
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
  isSelectionMode?: boolean;
  selectedItemIds?: string[];
  onToggleSelectItem?: (itemId: string) => void;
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
  isSelectionMode = false,
  selectedItemIds = [],
  onToggleSelectItem,
}) => {
  const setItemManual = useProjectsStore((s) => s.setItemManual);
  const renameItemGroup = useProjectsStore((s) => s.renameItemGroup);
  const deleteItemGroup = useProjectsStore((s) => s.deleteItemGroup);
  const addItemToGroup = useProjectsStore((s) => s.addItemToGroup);
  const removeItemFromGroup = useProjectsStore((s) => s.removeItemFromGroup);
  const reorderItems = useProjectsStore((s) => s.reorderItems);
  const reorderGroup = useProjectsStore((s) => s.reorderGroup);

  const { activeDraftId, setActiveDraft, closeSidebar } = useWorkspaceUi();
  const [justFilledItemId, setJustFilledItemId] = useState<string | null>(null);

  // Group inline rename state
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState<string>('');

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedGroupId, setDraggedGroupId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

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

  const handleSaveRename = (groupId: string) => {
    if (editingGroupName.trim()) {
      renameItemGroup(projectId, category.id, groupId, editingGroupName.trim());
    }
    setEditingGroupId(null);
  };

  const handleAddItemToGroup = (groupId: string) => {
    const newDraftId = addItemToGroup(projectId, category.id, groupId);
    setActiveDraft(category.id, newDraftId, '');
  };

  // Drag and drop handlers
  const handleDragStartItem = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOverItem = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDropItem = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedGroupId) {
      reorderGroup(projectId, category.id, draggedGroupId, targetIndex);
    } else if (draggedIndex !== null && draggedIndex !== targetIndex) {
      reorderItems(projectId, category.id, draggedIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDraggedGroupId(null);
    setDragOverIndex(null);
  };

  const groups = category.groups || [];
  const subtotal = categoryTotal(category);

  // Helper to render an item row
  const renderRow = (
    item: WorkItem,
    displayNumber: string,
    isGrouped: boolean,
    itemIndex: number
  ) => {
    const isDragOver = dragOverIndex === itemIndex && draggedIndex !== itemIndex;

    if (item.status === 'draft') {
      return (
        <DraftItemRow
          key={item.id}
          projectId={projectId}
          categoryId={category.id}
          item={item}
          itemIndex={itemIndex}
          displayNumber={displayNumber}
          isGrouped={isGrouped}
          searchCandidates={activeDraftId === item.id ? searchCandidates : []}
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
          itemIndex={itemIndex}
          displayNumber={displayNumber}
          isGrouped={isGrouped}
          isSelectionMode={isSelectionMode}
          isSelectedForGroup={selectedItemIds.includes(item.id)}
          onToggleSelectForGroup={() => onToggleSelectItem?.(item.id)}
          dragIndex={itemIndex}
          onDragStartItem={handleDragStartItem}
          onDragOverItem={handleDragOverItem}
          onDropItem={handleDropItem}
          isDragOver={isDragOver}
        />
      );
    }

    return (
      <ItemRow
        key={item.id}
        projectId={projectId}
        categoryId={category.id}
        item={item}
        itemIndex={itemIndex}
        displayNumber={displayNumber}
        isGrouped={isGrouped}
        isSelectionMode={isSelectionMode}
        isSelectedForGroup={selectedItemIds.includes(item.id)}
        onToggleSelectForGroup={() => onToggleSelectItem?.(item.id)}
        dragIndex={itemIndex}
        onDragStartItem={handleDragStartItem}
        onDragOverItem={handleDragOverItem}
        onDropItem={handleDropItem}
        isDragOver={isDragOver}
        autoFocusVolume={justFilledItemId === item.id}
      />
    );
  };

  // Build sequential in-place rows
  const renderedElements: React.ReactNode[] = [];
  let mainNumber = 0;
  let idx = 0;

  while (idx < category.items.length) {
    const item = category.items[idx];
    const groupDef = item.groupId ? groups.find((g) => g.id === item.groupId) : undefined;

    if (!groupDef) {
      // Standalone regular item
      mainNumber++;
      const currentItemIdx = idx;
      renderedElements.push(
        renderRow(item, String(mainNumber), false, currentItemIdx)
      );
      idx++;
    } else {
      // Group contiguous block starts
      mainNumber++;
      const groupMainNumber = mainNumber;
      const currentGroupId = groupDef.id;

      // Collect contiguous items of this group
      const blockItems: { item: WorkItem; index: number }[] = [];
      while (
        idx < category.items.length &&
        category.items[idx].groupId === currentGroupId
      ) {
        blockItems.push({ item: category.items[idx], index: idx });
        idx++;
      }

      const blockSubtotal = blockItems.reduce(
        (sum, entry) => sum + itemTotal(entry.item),
        0
      );

      const firstItemIndex = blockItems.length > 0 ? blockItems[0].index : 0;
      const isGroupDragOver =
        dragOverIndex !== null &&
        blockItems.some((bi) => bi.index === dragOverIndex) &&
        draggedGroupId !== currentGroupId;

      // 1. Group Header Row
      renderedElements.push(
        <tr
          key={`gh-${currentGroupId}-${groupMainNumber}`}
          onDragOver={(e) => {
            if (blockItems.length > 0) {
              handleDragOverItem(e, firstItemIndex);
            }
          }}
          onDrop={(e) => {
            if (blockItems.length > 0) {
              handleDropItem(e, firstItemIndex);
            }
          }}
          className={`bg-slate-100/90 border-t-2 border-b border-slate-300/80 select-none transition-colors ${
            isGroupDragOver ? 'border-t-2 border-teal-500 bg-teal-50/70' : ''
          }`}
        >
          <td className="py-2.5 px-2 text-center text-xs font-bold text-slate-700 bg-slate-200/50 w-14 align-middle">
            <div className="flex items-center justify-center gap-1">
              {!isSelectionMode && (
                <span
                  draggable
                  onDragStart={(e) => {
                    e.stopPropagation();
                    setDraggedGroupId(currentGroupId);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData(
                      'text/plain',
                      `group:${currentGroupId}`
                    );
                  }}
                  onDragEnd={() => {
                    setDraggedGroupId(null);
                    setDragOverIndex(null);
                  }}
                  className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 transition-colors p-0.5 rounded"
                  title="Tahan & geser untuk memindahkan seluruh grup"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </span>
              )}
              <span>{groupMainNumber}</span>
            </div>
          </td>
          <td colSpan={4} className="py-2 px-3">
            <div className="flex items-center gap-2 min-w-0">
              <Folder className="w-4 h-4 text-teal-600 shrink-0" />
              {editingGroupId === currentGroupId ? (
                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="text"
                    value={editingGroupName}
                    onChange={(e) => setEditingGroupName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveRename(currentGroupId);
                      if (e.key === 'Escape') setEditingGroupId(null);
                    }}
                    autoFocus
                    className="px-2 py-0.5 text-xs font-bold border border-teal-500 rounded bg-white text-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveRename(currentGroupId)}
                    className="p-1 text-teal-600 hover:bg-teal-50 rounded"
                    title="Simpan"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGroupId(null)}
                    className="p-1 text-slate-400 hover:bg-slate-200 rounded"
                    title="Batal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 tracking-tight">
                    {groupDef.nama}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded-full">
                    {blockItems.length} item
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGroupId(currentGroupId);
                      setEditingGroupName(groupDef.nama);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200/60"
                    title="Ubah nama grup"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </td>
          <td className="py-2 px-3 text-right text-xs bg-slate-200/40" />
          <td />
        </tr>
      );

      // 2. Render each item in the group with sub-numbering
      blockItems.forEach(({ item: blockItem, index: itemGlobalIndex }, subIdx) => {
        const subNumberStr = `${groupMainNumber}.${subIdx + 1}`;
        renderedElements.push(
          renderRow(blockItem, subNumberStr, true, itemGlobalIndex)
        );
      });


      // 4. Group Bottom Actions (Center Aligned)
      renderedElements.push(
        <tr
          key={`ga-${currentGroupId}-${groupMainNumber}`}
          className="bg-slate-50/40 border-b-2 border-slate-200/80"
        >
          <td colSpan={7} className="py-2.5 px-4 text-center">
            <div className="inline-flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleAddItemToGroup(currentGroupId)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-white hover:bg-teal-50 px-2.5 py-1 rounded border border-teal-200 shadow-2xs transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>+ Item</span>
              </button>

              <InlineConfirm
                ariaLabel={`Bubarkan grup ${groupDef.nama}`}
                promptText="Bubarkan grup?"
                confirmText="Ya, Ungroup"
                triggerText="Ungroup"
                size="sm"
                onConfirm={() =>
                  deleteItemGroup(projectId, category.id, currentGroupId)
                }
              />
            </div>
          </td>
        </tr>
      );
    }
  }

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full text-left border-collapse"
        aria-label={`Tabel rincian ${category.nama}`}
      >
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-[11px] font-bold uppercase text-[#64748B] tracking-wider select-none">
            <th scope="col" className="py-2.5 px-3 text-center w-14">
              No
            </th>
            <th scope="col" className="py-2.5 px-3">
              Uraian Pekerjaan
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
            <th scope="col" className="py-2.5 px-3 text-center w-16">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0] bg-white">
          {renderedElements}
        </tbody>
        <tfoot>
          <tr className="bg-slate-50/50 border-t-2 border-[#E2E8F0]">
            <td
              colSpan={5}
              className="py-2.5 px-4 text-xs font-bold text-slate-700 text-right"
            >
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
