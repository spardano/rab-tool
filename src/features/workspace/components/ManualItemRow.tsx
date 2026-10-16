import React, { useState, useEffect } from 'react';
import { Chip } from '@/shared/components/ui/Chip';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { decimalId, parseDecimalId, rupiah } from '@/shared/lib/format';
import { WorkItem, itemTotal, useProjectsStore } from '@/features/projects';

export interface ManualItemRowProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
  itemIndex: number;
}

export const ManualItemRow: React.FC<ManualItemRowProps> = ({
  projectId,
  categoryId,
  item,
  itemIndex,
}) => {
  const updateItem = useProjectsStore((s) => s.updateItem);
  const deleteItem = useProjectsStore((s) => s.deleteItem);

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
    updateItem(projectId, categoryId, item.id, { satuan: satuanStr });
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
    <tr className="border-b border-[#E2E8F0] hover:bg-slate-50/70 transition-colors">
      {/* No */}
      <td className="py-2.5 px-3 text-xs font-semibold text-slate-500 text-center w-12 align-middle">
        {itemIndex + 1}
      </td>

      {/* Uraian Free-Text */}
      <td className="py-2.5 px-3 align-middle">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Uraian manual"
              placeholder="Uraian pekerjaan manual"
              value={uraianStr}
              onChange={(e) => setUraianStr(e.target.value)}
              onBlur={handleUraianBlur}
              className="w-full h-8 px-2 text-xs font-semibold bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900"
            />
            <Chip variant="badge" className="text-[10px] shrink-0">
              Manual
            </Chip>
          </div>
        </div>
      </td>

      {/* Satuan Free-Text */}
      <td className="py-2 px-2 text-center w-16 align-middle">
        <input
          type="text"
          aria-label="Satuan manual"
          placeholder="ls / m2"
          value={satuanStr}
          onChange={(e) => setSatuanStr(e.target.value)}
          onBlur={handleSatuanBlur}
          className="w-full h-8 px-1 text-xs text-center font-medium bg-white border border-slate-300 rounded focus:border-[#0E7490] focus:ring-1 focus:ring-[#0E7490] text-slate-900 uppercase"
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

      {/* Delete */}
      <td className="py-2.5 px-3 text-center w-12 align-middle">
        <InlineConfirm
          iconOnly
          ariaLabel={`Hapus item ${item.uraian || 'manual'}`}
          promptText="Hapus?"
          onConfirm={() => deleteItem(projectId, categoryId, item.id)}
        />
      </td>
    </tr>
  );
};
