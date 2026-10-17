import React, { useState, useEffect } from 'react';
import { Layers, Plus, Trash2, Info, DoorClosed } from 'lucide-react';
import { decimalId } from '@/shared/lib/format';
import { CalculatorModuleProps } from './types';
import { parseNum } from './RebarCalculator';

export interface WallOpening {
  id: string;
  name: string;
  count: string;
  width: string;
  height: string;
}

export const WallCalculator: React.FC<CalculatorModuleProps> = ({
  initialInputs,
  onInputsChange,
  onResultChange,
}) => {
  // Wall Dimensions
  const [wallLength, setWallLength] = useState<string>(
    initialInputs?.wallLength ?? '12.0'
  );
  const [wallHeight, setWallHeight] = useState<string>(
    initialInputs?.wallHeight ?? '3.5'
  );
  const [wallCount, setWallCount] = useState<string>(
    initialInputs?.wallCount ?? '1'
  );

  // Dynamic Openings (Pintu & Jendela)
  const [openings, setOpenings] = useState<WallOpening[]>(() => {
    if (initialInputs?.openings && Array.isArray(initialInputs.openings)) {
      return initialInputs.openings;
    }
    return [
      { id: '1', name: 'Pintu Utama (P1)', count: '1', width: '0.90', height: '2.10' },
      { id: '2', name: 'Jendela Ganda (J1)', count: '2', width: '1.20', height: '1.40' },
    ];
  });

  // Structural Deduction (Kolom Praktis & Ring Balok)
  const [deductStructure, setDeductStructure] = useState<boolean>(
    initialInputs?.deductStructure ?? true
  );
  const [columnCount, setColumnCount] = useState<string>(
    initialInputs?.columnCount ?? '3'
  ); // Kolom praktis
  const [columnWidth, setColumnWidth] = useState<string>(
    initialInputs?.columnWidth ?? '0.12'
  ); // 12cm
  const [beamHeight, setBeamHeight] = useState<string>(
    initialInputs?.beamHeight ?? '0.15'
  ); // 15cm ring balk

  // Wall Material for Estimations
  const [materialType, setMaterialType] = useState<'bata_merah' | 'hebel_10' | 'batako'>(
    initialInputs?.materialType || 'hebel_10'
  );

  // Waste Factor (%)
  const [wasteFactor, setWasteFactor] = useState<string>(
    initialInputs?.wasteFactor ?? '3'
  );

  useEffect(() => {
    const P = parseNum(wallLength);
    const H = parseNum(wallHeight);
    const N = parseNum(wallCount) || 1;
    const waste = parseNum(wasteFactor) / 100;

    // 1. Gross Wall Area
    const grossArea = P * H * N;

    // 2. Openings Area
    const totalOpeningArea = openings.reduce((sum, item) => {
      const count = parseNum(item.count) || 1;
      const w = parseNum(item.width);
      const h = parseNum(item.height);
      return sum + count * w * h;
    }, 0);

    // 3. Structural Deduction (if enabled)
    let structuralArea = 0;
    if (deductStructure) {
      const colN = parseNum(columnCount);
      const colW = parseNum(columnWidth);
      const colArea = colN * colW * H; // Kolom praktis

      const bH = parseNum(beamHeight);
      const beamArea = P * bH * N; // Ring balok bagian atas
      structuralArea = colArea + beamArea;
    }

    // 4. Net Wall Area
    const netArea = Math.max(0, grossArea - totalOpeningArea - structuralArea);
    const grossTotalWithWaste = netArea * (1 + waste);
    const roundedArea = Math.round(grossTotalWithWaste * 100) / 100;

    // Material estimations based on SNI / standard field practices
    let materialNotes = '';
    if (materialType === 'bata_merah') {
      const bataCount = Math.round(grossTotalWithWaste * 70);
      const semenZak = Math.round((grossTotalWithWaste * 11.5) / 40); // 40kg zak
      materialNotes = `Estimasi Bata Merah: ± ${bataCount} bh (70 bh/m²), Semen: ± ${semenZak} zak (40kg)`;
    } else if (materialType === 'hebel_10') {
      const hebelCount = Math.round(grossTotalWithWaste * 8.33);
      const mortarZak = Math.round((grossTotalWithWaste * 4.0) / 40); // 40kg sak
      materialNotes = `Estimasi Bata Ringan (t=10cm): ± ${hebelCount} bh (8.33 bh/m²), Perekat: ± ${mortarZak} sak (40kg)`;
    } else {
      const batakoCount = Math.round(grossTotalWithWaste * 12.5);
      materialNotes = `Estimasi Batako: ± ${batakoCount} bh (12.5 bh/m²)`;
    }

    const formula = `(${decimalId(grossArea, 0, 2)}m² kotor - ${decimalId(totalOpeningArea, 0, 2)}m² bukaan${
      deductStructure ? ` - ${decimalId(structuralArea, 0, 2)}m² struktur` : ''
    }) × (1 + ${wasteFactor}%) = ${decimalId(roundedArea, 0, 2)} m²`;

    const notes = [
      `Luas Kotor: ${decimalId(grossArea, 0, 2)} m² | Total Bukaan Kusen: ${decimalId(totalOpeningArea, 0, 2)} m² (${openings.length} tipe)`,
      deductStructure
        ? `Potongan Struktur (Kolom Praktis & Ring Balok): ${decimalId(structuralArea, 0, 2)} m²`
        : 'Potongan Struktur: Dinonaktifkan',
      materialNotes,
    ];

    onInputsChange?.({
      wallLength,
      wallHeight,
      wallCount,
      openings,
      deductStructure,
      columnCount,
      columnWidth,
      beamHeight,
      materialType,
      wasteFactor,
    });

    onResultChange({
      volume: roundedArea,
      unit: 'm²',
      formulaText: formula,
      notes,
    });
  }, [
    wallLength,
    wallHeight,
    wallCount,
    openings,
    deductStructure,
    columnCount,
    columnWidth,
    beamHeight,
    materialType,
    wasteFactor,
    onInputsChange,
    onResultChange,
  ]);

  const handleAddOpening = () => {
    const nextId = String(Date.now());
    setOpenings((prev) => [
      ...prev,
      { id: nextId, name: `Bukaan #${prev.length + 1}`, count: '1', width: '0.80', height: '2.0' },
    ]);
  };

  const handleUpdateOpening = (id: string, field: keyof WallOpening, value: string) => {
    setOpenings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveOpening = (id: string) => {
    setOpenings((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Wall Gross Dimensions */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-teal-600" />
          Dimensi Dinding Utama (Bruto)
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Panjang Total P (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="12.0"
              value={wallLength}
              onChange={(e) => setWallLength(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tinggi Bersih T (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="3.5"
              value={wallHeight}
              onChange={(e) => setWallHeight(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Jumlah Dinding Serupa (N)
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={wallCount}
              onChange={(e) => setWallCount(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>
        </div>
      </div>

      {/* Openings List (Daftar Bukaan Pintu / Jendela) */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <DoorClosed className="w-3.5 h-3.5 text-teal-600" />
            Pengurangan Bukaan (Pintu & Jendela)
          </span>
          <button
            type="button"
            onClick={handleAddOpening}
            className="text-[11px] text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold transition-colors"
          >
            <Plus className="w-3 h-3" />
            Tambah Bukaan
          </button>
        </div>

        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {openings.map((op) => (
            <div
              key={op.id}
              className="p-2 bg-white rounded-lg border border-slate-200/90 flex items-center gap-2 text-xs"
            >
              <input
                type="text"
                placeholder="Nama (P1/J1)"
                value={op.name}
                onChange={(e) => handleUpdateOpening(op.id, 'name', e.target.value)}
                className="w-24 sm:w-28 h-7 px-2 text-xs bg-slate-50 border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
              />

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400">Jml:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="1"
                  value={op.count}
                  onChange={(e) => handleUpdateOpening(op.id, 'count', e.target.value)}
                  className="w-10 h-7 text-center text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
                />
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400">L:</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.9"
                  value={op.width}
                  onChange={(e) => handleUpdateOpening(op.id, 'width', e.target.value)}
                  className="w-12 h-7 text-center text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
                />
                <span className="text-[10px] text-slate-400">m</span>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400">T:</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="2.1"
                  value={op.height}
                  onChange={(e) => handleUpdateOpening(op.id, 'height', e.target.value)}
                  className="w-12 h-7 text-center text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
                />
                <span className="text-[10px] text-slate-400">m</span>
              </div>

              <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-auto hidden sm:inline">
                ={decimalId((parseNum(op.count) || 1) * parseNum(op.width) * parseNum(op.height), 0, 2)} m²
              </span>

              <button
                type="button"
                onClick={() => handleRemoveOpening(op.id)}
                className="p-1 text-slate-400 hover:text-red-500 rounded"
                title="Hapus bukaan"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {openings.length === 0 && (
            <div className="text-center py-2 text-xs text-slate-400">
              Tidak ada bukaan yang dikurangkan (dinding masif penuh).
            </div>
          )}
        </div>
      </div>

      {/* Structural Deduction (Kolom Praktis & Ring Balok) */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={deductStructure}
              onChange={(e) => setDeductStructure(e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
            />
            <span className="text-xs font-bold text-slate-800">
              Kurangi Luas Kolom Praktis & Ring Balok
            </span>
          </label>
        </div>

        {deductStructure && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Jml Kolom Praktis
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="3"
                value={columnCount}
                onChange={(e) => setColumnCount(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Lebar Kolom (m)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.12"
                value={columnWidth}
                onChange={(e) => setColumnWidth(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Tinggi Ring Balok (m)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.15"
                value={beamHeight}
                onChange={(e) => setBeamHeight(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Material Selection & Waste */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Jenis Pasangan (Estimasi Kebutuhan)
          </label>
          <select
            value={materialType}
            onChange={(e) =>
              setMaterialType(e.target.value as 'bata_merah' | 'hebel_10' | 'batako')
            }
            className="w-full h-8 px-2 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
          >
            <option value="hebel_10">Bata Ringan / Hebel 10cm</option>
            <option value="bata_merah">Bata Merah Standar</option>
            <option value="batako">Batako Semen</option>
          </select>
        </div>

        <div>
          <span className="block text-[11px] font-medium text-slate-600 mb-1">
            Faktor Waste (Bata Pecah / Spesi):
          </span>
          <div className="flex items-center gap-1.5">
            {['0', '3', '5', '7'].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWasteFactor(w)}
                className={`flex-1 py-1 rounded text-[11px] border ${
                  wasteFactor === w
                    ? 'bg-teal-600 text-white border-teal-600 font-bold'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {w}%
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

