import React, { useState, useEffect } from 'react';
import { GripVertical } from 'lucide-react';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { decimalId, parseDecimalId, rupiah } from '@/shared/lib/format';
import { WorkItem, itemTotal, useProjectsStore } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface ManualItemRowProps {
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
}

export const ManualItemRow: React.FC<ManualItemRowProps> = ({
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
}) => {
  const updateItem = useProjectsStore((s) => s.updateItem);
  const deleteItem = useProjectsStore((s) => s.deleteItem);
  const { selectedItemId, selectItem } = useWorkspaceUi();
  const isSelected = selectedItemId === item.id;

  const [uraianStr, setUraianStr] = useState(item.uraian);
  const [satuanStr, setSatuanStr] = useState(item.satuan);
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
    setSatuanStr(item.satuan);
  }, [item.satuan]);

  useEffect(() => {
    setVolumeStr(item.volume !== null ? decimalId(item.volume, 0, 2) : '');
  }, [item.volume]);

  useEffect(() => {
    setHargaStr(item.hargaSatuan !== null ? decimalId(item.hargaSatuan, 0, 0) : '');
  }, [item.hargaSatuan]);

  const handleUraianBlur = () => {
    updateItem(projectId, categoryId, item.id, { uraian: uraianStr });
  };

  const handleSatuanBlur = () => {
    const val = satuanStr.toLowerCase().trim();
    setSatuanStr(val);
    updateItem(projectId, categoryId, item.id, { satuan: val });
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
    <tr
      draggable={!isSelectionMode}
      onDragStart={(e) => onDragStartItem?.(e, dragIndex ?? itemIndex)}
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
              aria-label={`Pilih item ${item.uraian || 'manual'}`}
              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300 cursor-pointer"
            />
          ) : (
            <span className="min-w-[1.25rem] text-center font-mono">{displayNumber || itemIndex + 1}</span>
          )}
        </div>
      </td>

      {/* Uraian Free-Text */}
      <td className="py-2.5 px-3 align-middle">
        <input
          type="text"
          aria-label="Uraian manual"
          placeholder="Uraian pekerjaan manual"
          value={uraianStr}
          onChange={(e) => setUraianStr(e.target.value)}
          onBlur={handleUraianBlur}
          className="w-full h-8 px-2 text-xs font-semibold bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
        />
      </td>

      {/* Satuan Free-Text */}
      <td className="py-2 px-2 text-center w-16 align-middle">
        <input
          type="text"
          aria-label="Satuan manual"
          placeholder="ls / m2"
          value={satuanStr}
          onChange={(e) => setSatuanStr(e.target.value.toLowerCase())}
          onBlur={handleSatuanBlur}
          className="w-full h-8 px-1 text-xs text-center font-medium bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900 lowercase"
        />
      </td>

      {/* Volume Input */}
      <td className="py-2 px-2 text-right w-24 align-middle">
        <input
          type="text"
          inputMode="decimal"
          aria-label="Volume manual"
          placeholder="0,00"
          value={volumeStr}
          onChange={(e) => setVolumeStr(e.target.value)}
          onBlur={handleVolumeBlur}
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
            aria-label="Harga satuan manual"
            placeholder="0"
            value={hargaStr}
            onChange={(e) => setHargaStr(e.target.value)}
            onBlur={handleHargaBlur}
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
            ariaLabel={`Hapus item ${item.uraian || 'manual'}`}
            promptText="Hapus?"
            onConfirm={() => deleteItem(projectId, categoryId, item.id)}
          />
        </div>
      </td>
    </tr>
  );
};
