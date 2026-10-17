import React, { useState, useEffect } from 'react';
import { ShieldAlert, Layers, Info } from 'lucide-react';
import { decimalId } from '@/shared/lib/format';
import { CalculatorModuleProps } from './types';

// SNI Standard Bar Diameters
export const SNI_DIAMETERS = [6, 8, 10, 12, 13, 16, 19, 22, 25, 28, 32];

// SNI 07-2052 Steel Unit Weight (kg/m) = 0.006165 * D^2
export function getSniUnitWeight(diameterMm: number): number {
  return 0.006165 * diameterMm * diameterMm;
}

export function parseNum(val: string): number {
  if (!val) return 0;
  const clean = val.replace(',', '.').trim();
  const parsed = parseFloat(clean);
  return isNaN(parsed) ? 0 : parsed;
}

export const RebarCalculator: React.FC<CalculatorModuleProps> = ({
  initialInputs,
  onInputsChange,
  onResultChange,
}) => {
  // Element type & Dimensions
  const [elementType, setElementType] = useState<'kolom' | 'balok' | 'sloof' | 'plat'>(
    initialInputs?.elementType || 'kolom'
  );
  const [elementLength, setElementLength] = useState<string>(
    initialInputs?.elementLength ?? '3.5'
  );
  const [elementWidth, setElementWidth] = useState<string>(
    initialInputs?.elementWidth ?? '0.20'
  );
  const [elementHeight, setElementHeight] = useState<string>(
    initialInputs?.elementHeight ?? '0.30'
  );
  const [coverThickness, setCoverThickness] = useState<string>(
    initialInputs?.coverThickness ?? '0.025'
  );
  const [elementCount, setElementCount] = useState<string>(
    initialInputs?.elementCount ?? '4'
  );

  // Main / Longitudinal Bars
  const [mainDiameter, setMainDiameter] = useState<number>(
    initialInputs?.mainDiameter ?? 13
  );
  const [mainCount, setMainCount] = useState<string>(
    initialInputs?.mainCount ?? '6'
  );
  const [hookMode, setHookMode] = useState<'standard' | 'manual'>(
    initialInputs?.hookMode || 'standard'
  );
  const [manualHookLength, setManualHookLength] = useState<string>(
    initialInputs?.manualHookLength ?? '0.40'
  );

  // Stirrups / Sengkang / Begel
  const [includeStirrups, setIncludeStirrups] = useState<boolean>(
    initialInputs?.includeStirrups ?? true
  );
  const [stirrupDiameter, setStirrupDiameter] = useState<number>(
    initialInputs?.stirrupDiameter ?? 8
  );
  const [stirrupSpacing, setStirrupSpacing] = useState<string>(
    initialInputs?.stirrupSpacing ?? '0.15'
  );

  // Waste & Tolerance Factor
  const [wasteFactor, setWasteFactor] = useState<string>(
    initialInputs?.wasteFactor ?? '5'
  );

  useEffect(() => {
    const L = parseNum(elementLength);
    const b = parseNum(elementWidth);
    const h = parseNum(elementHeight);
    const c = parseNum(coverThickness);
    const N = parseNum(elementCount) || 1;
    const nMain = parseNum(mainCount);
    const s = parseNum(stirrupSpacing);
    const waste = parseNum(wasteFactor) / 100;

    // Hook / Overlap calculation: SNI 135° hook or development length (approx 40d or 0.2m min)
    let hookLen = 0;
    if (hookMode === 'standard') {
      // 2 standard hooks / lewatan ~ 40 * d (in meters)
      hookLen = Math.max(0.3, (40 * mainDiameter) / 1000);
    } else {
      hookLen = parseNum(manualHookLength);
    }

    // 1. Main Rebar Calculation
    const mainBarLength = L + hookLen;
    const mainWeightPerMeter = getSniUnitWeight(mainDiameter);
    const totalMainLength = mainBarLength * nMain * N;
    const totalMainWeight = totalMainLength * mainWeightPerMeter;

    // 2. Stirrup Rebar Calculation
    let totalStirrupWeight = 0;
    let totalStirrupLength = 0;
    let stirrupPerElement = 0;
    let singleStirrupLen = 0;
    const stirrupWeightPerMeter = getSniUnitWeight(stirrupDiameter);

    if (includeStirrups && s > 0 && b > 0 && h > 0) {
      stirrupPerElement = Math.floor(L / s) + 1;
      // Dimensions of stirrup after deducting concrete cover on both sides
      const bs = Math.max(0.05, b - 2 * c);
      const hs = Math.max(0.05, h - 2 * c);
      // SNI hook 135°: 2 x 6 * d_s (min 7.5 cm each)
      const hookStirrup = Math.max(0.15, (2 * 6 * stirrupDiameter) / 1000);
      singleStirrupLen = 2 * (bs + hs) + hookStirrup;

      totalStirrupLength = singleStirrupLen * stirrupPerElement * N;
      totalStirrupWeight = totalStirrupLength * stirrupWeightPerMeter;
    }

    // Subtotal & Total with Waste
    const grossWeight = (totalMainWeight + totalStirrupWeight) * (1 + waste);
    const roundedTotal = Math.round(grossWeight * 100) / 100;

    // Estimations (12m commercial rebar length)
    const mainBars12m = Math.ceil(totalMainLength / 12);
    const stirrupBars12m = Math.ceil(totalStirrupLength / 12);
    const bendratKg = Math.round(grossWeight * 0.015 * 10) / 10; // ~1.5%

    const formula = `(${decimalId(totalMainWeight, 0, 1)} kg utama + ${decimalId(totalStirrupWeight, 0, 1)} kg sengkang) × (1 + ${wasteFactor}%) = ${decimalId(roundedTotal, 0, 2)} kg`;

    const notes = [
      `Tulangan Utama: ${nMain} × D${mainDiameter} (${decimalId(totalMainWeight, 0, 1)} kg) ≈ ${mainBars12m} btg (12m)`,
      includeStirrups
        ? `Sengkang: Ø${stirrupDiameter}-${Math.round(s * 100)}cm (${decimalId(totalStirrupWeight, 0, 1)} kg) ≈ ${stirrupBars12m} btg (12m)`
        : 'Sengkang: Tidak dihitung',
      `Estimasi Kawat Bendrat: ± ${decimalId(bendratKg, 0, 1)} kg`,
    ];

    onInputsChange?.({
      elementType,
      elementLength,
      elementWidth,
      elementHeight,
      coverThickness,
      elementCount,
      mainDiameter,
      mainCount,
      hookMode,
      manualHookLength,
      includeStirrups,
      stirrupDiameter,
      stirrupSpacing,
      wasteFactor,
    });

    onResultChange({
      volume: roundedTotal,
      unit: 'kg',
      formulaText: formula,
      notes,
    });
  }, [
    elementType,
    elementLength,
    elementWidth,
    elementHeight,
    coverThickness,
    elementCount,
    mainDiameter,
    mainCount,
    hookMode,
    manualHookLength,
    includeStirrups,
    stirrupDiameter,
    stirrupSpacing,
    wasteFactor,
    onInputsChange,
    onResultChange,
  ]);

  return (
    <div className="space-y-4">
      {/* Element Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Tipe Komponen Struktur Beton
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(['kolom', 'balok', 'sloof', 'plat'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setElementType(type);
                if (type === 'plat') {
                  setIncludeStirrups(false);
                } else {
                  setIncludeStirrups(true);
                }
              }}
              className={`py-1.5 px-2 text-xs font-semibold rounded-lg border capitalize transition-all ${
                elementType === type
                  ? 'bg-teal-50 border-teal-600 text-teal-800 ring-1 ring-teal-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Element Dimensions */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-teal-600" />
          Dimensi Elemen ({elementType.toUpperCase()})
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Panjang L (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="3.5"
              value={elementLength}
              onChange={(e) => setElementLength(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Lebar b (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.20"
              value={elementWidth}
              onChange={(e) => setElementWidth(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tinggi h (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.30"
              value={elementHeight}
              onChange={(e) => setElementHeight(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Jumlah Unit (N)
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="4"
              value={elementCount}
              onChange={(e) => setElementCount(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
          <span>Selimut Beton (SNI):</span>
          <div className="flex items-center gap-1.5">
            {[0.02, 0.025, 0.03, 0.04].map((thick) => (
              <button
                key={thick}
                type="button"
                onClick={() => setCoverThickness(String(thick))}
                className={`px-1.5 py-0.5 rounded text-[10px] border ${
                  parseNum(coverThickness) === thick
                    ? 'bg-teal-100 text-teal-800 border-teal-300 font-bold'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {thick * 100} cm
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Longitudinal Rebar */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            Tulangan Utama / Pokok (Longitudinal)
          </span>
          <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
            SNI: {decimalId(getSniUnitWeight(mainDiameter), 0, 3)} kg/m
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Diameter Besi (D)
            </label>
            <select
              value={mainDiameter}
              onChange={(e) => setMainDiameter(Number(e.target.value))}
              className="w-full h-8 px-2 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            >
              {SNI_DIAMETERS.filter((d) => d >= 8).map((d) => (
                <option key={d} value={d}>
                  D{d} ({decimalId(getSniUnitWeight(d), 0, 3)} kg/m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Jumlah Batang (n)
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="4"
              value={mainCount}
              onChange={(e) => setMainCount(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-medium text-slate-600">
                Kait / Penyaluran
              </label>
              <button
                type="button"
                onClick={() => setHookMode((m) => (m === 'standard' ? 'manual' : 'standard'))}
                className="text-[10px] text-teal-700 hover:underline"
              >
                {hookMode === 'standard' ? 'Manual' : 'SNI Auto'}
              </button>
            </div>
            {hookMode === 'standard' ? (
              <div className="h-8 px-2.5 flex items-center bg-slate-100 rounded-md text-[11px] text-slate-600 border border-slate-200">
                SNI 40D (± {decimalId(Math.max(0.3, (40 * mainDiameter) / 1000), 0, 2)} m)
              </div>
            ) : (
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.40"
                value={manualHookLength}
                onChange={(e) => setManualHookLength(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
            )}
          </div>
        </div>
      </div>

      {/* Stirrup Rebar */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeStirrups}
              onChange={(e) => setIncludeStirrups(e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
            />
            <span className="text-xs font-bold text-slate-800">
              Tulangan Geser / Sengkang (Begel)
            </span>
          </label>
          {includeStirrups && (
            <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
              SNI: {decimalId(getSniUnitWeight(stirrupDiameter), 0, 3)} kg/m
            </span>
          )}
        </div>

        {includeStirrups && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Diameter Sengkang (Ø)
              </label>
              <select
                value={stirrupDiameter}
                onChange={(e) => setStirrupDiameter(Number(e.target.value))}
                className="w-full h-8 px-2 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              >
                {[6, 8, 10, 12].map((d) => (
                  <option key={d} value={d}>
                    Ø{d} ({decimalId(getSniUnitWeight(d), 0, 3)} kg/m)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Jarak Antar Sengkang (m)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.15"
                value={stirrupSpacing}
                onChange={(e) => setStirrupSpacing(e.target.value)}
                className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Waste & Tolerance */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-slate-600 font-medium flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          Faktor Waste & Toleransi Potongan:
        </span>
        <div className="flex items-center gap-1.5">
          {['0', '3', '5', '7'].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWasteFactor(w)}
              className={`px-2 py-0.5 rounded text-[11px] border ${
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
  );
};
