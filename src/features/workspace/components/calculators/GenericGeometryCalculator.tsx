import React, { useState, useEffect } from 'react';
import { Box, Square, Cylinder, Activity, Plus, Trash2 } from 'lucide-react';
import { decimalId } from '@/shared/lib/format';
import { CalculatorModuleProps } from './types';
import { parseNum } from './RebarCalculator';

export type GenericPreset = 'box' | 'trapezoid' | 'cylinder' | 'area' | 'linear';

export const GenericGeometryCalculator: React.FC<
  CalculatorModuleProps & { defaultPreset?: GenericPreset }
> = ({ itemSatuan, initialInputs, onInputsChange, onResultChange, defaultPreset }) => {
  // Preset tab
  const [preset, setPreset] = useState<GenericPreset>(() => {
    if (initialInputs?.preset) return initialInputs.preset;
    if (defaultPreset) return defaultPreset;
    const unitLower = itemSatuan.toLowerCase();
    if (unitLower.includes('m2') || unitLower.includes('m²')) return 'area';
    if (unitLower === 'm' || unitLower.includes('m1') || unitLower.includes('m\'')) return 'linear';
    return 'box';
  });

  // Box inputs (P x L x T x N)
  const [boxP, setBoxP] = useState<string>(initialInputs?.boxP ?? '');
  const [boxL, setBoxL] = useState<string>(initialInputs?.boxL ?? '');
  const [boxT, setBoxT] = useState<string>(initialInputs?.boxT ?? '');
  const [boxN, setBoxN] = useState<string>(initialInputs?.boxN ?? '1');

  // Area inputs (P x L x N)
  const [areaP, setAreaP] = useState<string>(initialInputs?.areaP ?? '');
  const [areaL, setAreaL] = useState<string>(initialInputs?.areaL ?? '');
  const [areaN, setAreaN] = useState<string>(initialInputs?.areaN ?? '1');

  // Cylinder inputs (Diameter/Radius x T x N)
  const [cylMode, setCylMode] = useState<'diameter' | 'radius'>(
    initialInputs?.cylMode || 'diameter'
  );
  const [cylD, setCylD] = useState<string>(initialInputs?.cylD ?? '');
  const [cylT, setCylT] = useState<string>(initialInputs?.cylT ?? '');
  const [cylN, setCylN] = useState<string>(initialInputs?.cylN ?? '1');

  // Trapezoid inputs ((a + b) / 2 x T x P x N)
  const [trapA, setTrapA] = useState<string>(initialInputs?.trapA ?? '');
  const [trapB, setTrapB] = useState<string>(initialInputs?.trapB ?? '');
  const [trapT, setTrapT] = useState<string>(initialInputs?.trapT ?? '');
  const [trapP, setTrapP] = useState<string>(initialInputs?.trapP ?? '');
  const [trapN, setTrapN] = useState<string>(initialInputs?.trapN ?? '1');

  // Linear segments list
  const [segments, setSegments] = useState<string[]>(
    initialInputs?.segments || ['']
  );
  const [linearN, setLinearN] = useState<string>(initialInputs?.linearN ?? '1');

  useEffect(() => {
    let calculated = 0;
    let formulaDesc = '';
    let unit = 'm³';

    switch (preset) {
      case 'box': {
        const p = parseNum(boxP);
        const l = parseNum(boxL);
        const t = parseNum(boxT);
        const n = parseNum(boxN) || 1;
        calculated = p * l * t * n;
        formulaDesc = `${p || 0} × ${l || 0} × ${t || 0} × ${n} = ${decimalId(calculated, 0, 3)} m³`;
        unit = 'm³';
        break;
      }
      case 'area': {
        const p = parseNum(areaP);
        const l = parseNum(areaL);
        const n = parseNum(areaN) || 1;
        calculated = p * l * n;
        formulaDesc = `${p || 0} × ${l || 0} × ${n} = ${decimalId(calculated, 0, 3)} m²`;
        unit = 'm²';
        break;
      }
      case 'cylinder': {
        const dOrR = parseNum(cylD);
        const radius = cylMode === 'diameter' ? dOrR / 2 : dOrR;
        const t = parseNum(cylT);
        const n = parseNum(cylN) || 1;
        calculated = Math.PI * radius * radius * t * n;
        formulaDesc = `π × (${radius.toFixed(2)})² × ${t || 0} × ${n} = ${decimalId(calculated, 0, 3)} m³`;
        unit = 'm³';
        break;
      }
      case 'trapezoid': {
        const a = parseNum(trapA);
        const b = parseNum(trapB);
        const t = parseNum(trapT);
        const p = parseNum(trapP);
        const n = parseNum(trapN) || 1;
        calculated = ((a + b) / 2) * t * p * n;
        formulaDesc = `((${a || 0} + ${b || 0}) / 2) × ${t || 0} × ${p || 0} × ${n} = ${decimalId(calculated, 0, 3)} m³`;
        unit = 'm³';
        break;
      }
      case 'linear': {
        const sum = segments.reduce((acc, curr) => acc + parseNum(curr), 0);
        const n = parseNum(linearN) || 1;
        calculated = sum * n;
        formulaDesc = `(${sum || 0}) × ${n} = ${decimalId(calculated, 0, 3)} m'`;
        unit = "m'";
        break;
      }
    }

    const roundedVolume = Math.round(calculated * 100) / 100;

    onInputsChange?.({
      preset,
      boxP,
      boxL,
      boxT,
      boxN,
      areaP,
      areaL,
      areaN,
      cylMode,
      cylD,
      cylT,
      cylN,
      trapA,
      trapB,
      trapT,
      trapP,
      trapN,
      segments,
      linearN,
    });

    onResultChange({
      volume: roundedVolume,
      unit,
      formulaText: formulaDesc,
    });
  }, [
    preset,
    boxP,
    boxL,
    boxT,
    boxN,
    areaP,
    areaL,
    areaN,
    cylMode,
    cylD,
    cylT,
    cylN,
    trapA,
    trapB,
    trapT,
    trapP,
    trapN,
    segments,
    linearN,
    onInputsChange,
    onResultChange,
  ]);

  const handleAddSegment = () => {
    setSegments((prev) => [...prev, '']);
  };

  const handleUpdateSegment = (idx: number, val: string) => {
    setSegments((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleRemoveSegment = (idx: number) => {
    setSegments((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      {/* Preset Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setPreset('box')}
          className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            preset === 'box'
              ? 'bg-[#0E7490] text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          Balok / Galian (m³)
        </button>

        <button
          type="button"
          onClick={() => setPreset('area')}
          className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            preset === 'area'
              ? 'bg-[#0E7490] text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Square className="w-3.5 h-3.5" />
          Luas Persegi (m²)
        </button>

        <button
          type="button"
          onClick={() => setPreset('cylinder')}
          className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            preset === 'cylinder'
              ? 'bg-[#0E7490] text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Cylinder className="w-3.5 h-3.5" />
          Silinder (m³)
        </button>

        <button
          type="button"
          onClick={() => setPreset('trapezoid')}
          className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            preset === 'trapezoid'
              ? 'bg-[#0E7490] text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Trapesium (m³)
        </button>

        <button
          type="button"
          onClick={() => setPreset('linear')}
          className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            preset === 'linear'
              ? 'bg-[#0E7490] text-white shadow-2xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Panjang Linier (m&apos;)
        </button>
      </div>

      {/* Preset Content */}
      {preset === 'box' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Panjang (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="6.5"
              value={boxP}
              onChange={(e) => setBoxP(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lebar (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="4.0"
              value={boxL}
              onChange={(e) => setBoxL(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tinggi / Tebal (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.12"
              value={boxT}
              onChange={(e) => setBoxT(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Unit (N)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={boxN}
              onChange={(e) => setBoxN(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
        </div>
      )}

      {preset === 'area' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Panjang (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="12.0"
              value={areaP}
              onChange={(e) => setAreaP(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lebar / Tinggi (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="3.5"
              value={areaL}
              onChange={(e) => setAreaL(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Sisi (N)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={areaN}
              onChange={(e) => setAreaN(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
        </div>
      )}

      {preset === 'cylinder' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-200">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                {cylMode === 'diameter' ? 'Diameter (m)' : 'Jari-jari (m)'}
              </label>
              <button
                type="button"
                onClick={() => setCylMode((m) => (m === 'diameter' ? 'radius' : 'diameter'))}
                className="text-[10px] text-teal-700 underline font-semibold"
              >
                {cylMode === 'diameter' ? 'r' : 'd'}
              </button>
            </div>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.30"
              value={cylD}
              onChange={(e) => setCylD(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tinggi (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="4.0"
              value={cylT}
              onChange={(e) => setCylT(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah (N)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={cylN}
              onChange={(e) => setCylN(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
        </div>
      )}

      {preset === 'trapezoid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lebar Atas a (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="1.2"
              value={trapA}
              onChange={(e) => setTrapA(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lebar Bawah b (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.6"
              value={trapB}
              onChange={(e) => setTrapB(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tinggi T (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.8"
              value={trapT}
              onChange={(e) => setTrapT(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Panjang Bentang P (m)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="50.0"
              value={trapP}
              onChange={(e) => setTrapP(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
        </div>
      )}

      {preset === 'linear' && (
        <div className="space-y-3 bg-slate-50/80 p-3 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Daftar Segmen Panjang</span>
            <button
              type="button"
              onClick={handleAddSegment}
              className="text-[11px] text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded font-semibold flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Tambah
            </button>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {segments.map((seg, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 w-5">#{idx + 1}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="Panjang (m)"
                  value={seg}
                  onChange={(e) => handleUpdateSegment(idx, e.target.value)}
                  className="flex-1 h-7 px-2 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
                />
                {segments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSegment(idx)}
                    className="p-1 text-slate-400 hover:text-red-500 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pengali Jalur (N)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="1"
              value={linearN}
              onChange={(e) => setLinearN(e.target.value)}
              className="w-24 h-7 px-2 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-[#0E7490]"
            />
          </div>
        </div>
      )}
    </div>
  );
};

