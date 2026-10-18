import React, { useState, useEffect, useRef } from 'react';
import { GripVertical } from 'lucide-react';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { decimalId, parseDecimalId, rupiah } from '@/shared/lib/format';
import { WorkItem, itemTotal, useProjectsStore } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface ItemRowProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
  itemIndex: number;
  displayNumber?: string;
  isGrouped?: boolean;
  isSelectionMode?: boolean;
  isSelectedForGroup?: boolean;
  onToggleSelectForGroup?: () => void;
  dragIndex?: number;
  onDragStartItem?: (e: React.DragEvent, index: number) => void;
  onDragOverItem?: (e: React.DragEvent, index: number) => void;
  onDropItem?: (e: React.DragEvent, index: number) => void;
  isDragOver?: boolean;
  autoFocusVolume?: boolean;
}

export const ItemRow: React.FC<ItemRowProps> = ({
  projectId,
  categoryId,
  item,
  itemIndex,
  displayNumber,
  isGrouped = false,
  isSelectionMode = false,
  isSelectedForGroup = false,
  onToggleSelectForGroup,
  dragIndex,
  onDragStartItem,
  onDragOverItem,
  onDropItem,
  isDragOver = false,
  autoFocusVolume = false,
}) => {
  const updateItem = useProjectsStore((s) => s.updateItem);
  const deleteItem = useProjectsStore((s) => s.deleteItem);
  const { selectedItemId, selectItem } = useWorkspaceUi();
  const isSelected = selectedItemId === item.id;

  const volumeInputRef = useRef<HTMLInputElement>(null);

  // Local text input states for smooth typing before blur/commit
  const [uraianStr, setUraianStr] = useState(item.uraian);
  const [volumeStr, setVolumeStr] = useState(
    item.volume !== null ? decimalId(item.volume, 0, 2) : ''
  );
  const [hargaStr, setHargaStr] = useState(
    item.hargaSatuan !== null ? decimalId(item.hargaSatuan, 0, 0) : ''
  );

  useEffect(() => {
    setUraianStr(item.uraian);
  }, [item.uraian]);

  useEffect(() => {
    setVolumeStr(item.volume !== null ? decimalId(item.volume, 0, 2) : '');
  }, [item.volume]);

  useEffect(() => {
    setHargaStr(item.hargaSatuan !== null ? decimalId(item.hargaSatuan, 0, 0) : '');
  }, [item.hargaSatuan]);

  useEffect(() => {
    if (autoFocusVolume && volumeInputRef.current) {
      volumeInputRef.current.focus();
      volumeInputRef.current.select();
    }
  }, [autoFocusVolume]);

  const handleUraianBlur = () => {
    const trimmed = uraianStr.trim();
    if (trimmed && trimmed !== item.uraian) {
      updateItem(projectId, categoryId, item.id, { uraian: trimmed });
    } else {
      setUraianStr(item.uraian);
    }
  };

  const handleVolumeBlur = () => {
    const parsed = parseDecimalId(volumeStr);
    updateItem(projectId, categoryId, item.id, { volume: parsed });
    if (parsed !== null) {
      setVolumeStr(decimalId(parsed, 0, 2));
    }
  };

  const handleHargaBlur = () => {
    const parsed = parseDecimalId(hargaStr);
    updateItem(projectId, categoryId, item.id, { hargaSatuan: parsed });
    if (parsed !== null) {
      setHargaStr(decimalId(parsed, 0, 0));
    }
  };

  const total = itemTotal(item);

  return (
    <>
      <tr
        onDragOver={(e) => onDragOverItem?.(e, dragIndex ?? itemIndex)}
        onDrop={(e) => onDropItem?.(e, dragIndex ?? itemIndex)}
        onClick={() => {
          if (isSelectionMode) {
            onToggleSelectForGroup?.();
          } else {
            selectItem(categoryId, item.id);
          }
        }}
        className={`border-b border-[#E2E8F0] cursor-pointer transition-colors relative group ${
          isDragOver ? 'border-t-2 border-teal-500 bg-teal-50/60' : ''
        } ${
          isSelected
            ? 'bg-teal-50/70 ring-2 ring-teal-600 ring-inset'
            : isSelectedForGroup
            ? 'bg-teal-50/40'
            : isGrouped
            ? 'bg-slate-100/70 hover:bg-slate-200/60'
            : 'bg-white hover:bg-slate-50/70'
        }`}
      >
        {/* No / Grip / Checkbox */}
        <td className="py-2.5 px-2 text-xs font-semibold text-slate-500 text-center w-14 align-middle select-none">
          <div className="flex items-center justify-center gap-1">
            {!isSelectionMode && (
              <span
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  onDragStartItem?.(e, dragIndex ?? itemIndex);
                }}
                className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 transition-colors p-0.5 rounded"
                title="Tahan & geser untuk mengubah urutan item"
              >
                <GripVertical className="w-3.5 h-3.5" />
              </span>
            )}
            {isSelectionMode ? (
              <input
                type="checkbox"
                checked={isSelectedForGroup}
                onChange={(e) => {
                  e.stopPropagation();
                  onToggleSelectForGroup?.();
                }}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Pilih item ${item.uraian}`}
                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300 cursor-pointer"
              />
            ) : (
              <span className="min-w-[1.25rem] text-center font-mono">{displayNumber || itemIndex + 1}</span>
            )}
          </div>
        </td>

        {/* Uraian (Inline Editable) */}
        <td className="py-1.5 px-3 align-middle">
          <input
            type="text"
            value={uraianStr}
            onChange={(e) => setUraianStr(e.target.value)}
            onBlur={handleUraianBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              selectItem(categoryId, item.id);
            }}
            title="Klik untuk mengubah penamaan uraian pekerjaan"
            className="w-full px-2 py-1 text-sm font-semibold text-slate-900 bg-transparent hover:bg-white hover:border-slate-300 focus:bg-white border border-transparent rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] focus:outline-none transition-all"
          />
        </td>

        {/* Satuan */}
        <td className="py-2.5 px-3 text-xs font-medium text-slate-700 text-center w-16 align-middle">
          {item.satuan}
        </td>

        {/* Volume Input */}
        <td className="py-2 px-2 text-right w-24 align-middle">
          <input
            ref={volumeInputRef}
            type="text"
            inputMode="decimal"
            aria-label={`Volume untuk ${item.uraian}`}
            placeholder="0,00"
            value={volumeStr}
            onChange={(e) => setVolumeStr(e.target.value)}
            onBlur={handleVolumeBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleVolumeBlur();
            }}
            className="w-full h-8 px-2 text-xs font-semibold text-right bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
          />
        </td>

        {/* Harga Satuan Input */}
        <td className="py-2 px-2 text-right w-28 align-middle">
          <div className="relative flex items-center">
            <span className="absolute left-2 text-[10px] text-slate-400 select-none">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              aria-label={`Harga satuan untuk ${item.uraian}`}
              placeholder="0"
              value={hargaStr}
              onChange={(e) => setHargaStr(e.target.value)}
              onBlur={handleHargaBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleHargaBlur();
              }}
              className="w-full h-8 pl-6 pr-2 text-xs font-semibold text-right bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
            />
          </div>
        </td>

        {/* Jumlah */}
        <td className="py-2.5 px-3 text-xs font-bold text-slate-900 text-right w-32 align-middle">
          {rupiah(total)}
        </td>

        {/* Action: Delete */}
        <td
          className="py-2.5 px-3 text-center w-16 align-middle"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-center gap-1">
            <InlineConfirm
              iconOnly
              ariaLabel={`Hapus item ${item.uraian}`}
              promptText="Hapus?"
              onConfirm={() => deleteItem(projectId, categoryId, item.id)}
            />
          </div>
        </td>
      </tr>
    </>
  );
};
