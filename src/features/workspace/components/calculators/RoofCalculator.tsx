import React, { useState, useEffect } from 'react';
import { Home, Compass, Layers, Info } from 'lucide-react';
import { decimalId } from '@/shared/lib/format';
import { CalculatorModuleProps } from './types';
import { parseNum } from './RebarCalculator';

export type RoofShape = 'pelana' | 'limasan' | 'miring_tunggal';

export const RoofCalculator: React.FC<CalculatorModuleProps> = ({
  initialInputs,
  onInputsChange,
  onResultChange,
}) => {
  // Shape
  const [shape, setShape] = useState<RoofShape>(
    initialInputs?.shape || 'pelana'
  );

  // Building Dimensions
  const [buildingLength, setBuildingLength] = useState<string>(
    initialInputs?.buildingLength ?? '10.0'
  );
  const [buildingWidth, setBuildingWidth] = useState<string>(
    initialInputs?.buildingWidth ?? '7.0'
  );
  const [overhang, setOverhang] = useState<string>(
    initialInputs?.overhang ?? '0.80'
  ); // Overstek teritisan (m)

  // Slope Angle
  const [angleDeg, setAngleDeg] = useState<string>(
    initialInputs?.angleDeg ?? '30'
  ); // Derajat

  // Roof Material Type for Estimations
  const [roofCoverType, setRoofCoverType] = useState<
    'genteng_beton' | 'genteng_keramik' | 'spandek' | 'genteng_metal'
  >(initialInputs?.roofCoverType || 'genteng_beton');

  // Waste & Overlap factor (%)
  const [wasteFactor, setWasteFactor] = useState<string>(
    initialInputs?.wasteFactor ?? '5'
  );

  useEffect(() => {
    const P = parseNum(buildingLength);
    const L = parseNum(buildingWidth);
    const O = parseNum(overhang);
    const alpha = parseNum(angleDeg);
    const waste = parseNum(wasteFactor) / 100;

    // Dimensions including overhang
    const effLength = P + 2 * O;
    const effWidth = L + 2 * O;
    const flatArea = effLength * effWidth;

    // Slope calculation: Cosine of angle
    const alphaRad = (alpha * Math.PI) / 180;
    const cosAlpha = Math.cos(alphaRad) || 1;
    const slopeFactor = 1 / cosAlpha;

    // Inclined roof area
    let netRoofArea = flatArea * slopeFactor;
    if (shape === 'limasan') {
      // Limasan/perisai slightly higher due to 4 sloping planes and hips intersection
      netRoofArea = flatArea * slopeFactor * 1.05;
    }

    const grossArea = netRoofArea * (1 + waste);
    const roundedArea = Math.round(grossArea * 100) / 100;

    // Material estimations
    const c75Meters = netRoofArea * 3.8;
    const c75Bars6m = Math.ceil(c75Meters / 6);
    const rengMeters = netRoofArea * 6.0;
    const rengBars6m = Math.ceil(rengMeters / 6);
    const screwPcs = Math.round(netRoofArea * 20);

    let coverEstimate = '';
    switch (roofCoverType) {
      case 'genteng_beton':
        coverEstimate = `Genteng Beton: ± ${Math.round(grossArea * 10)} bh (10 bh/m²)`;
        break;
      case 'genteng_keramik':
        coverEstimate = `Genteng Keramik: ± ${Math.round(grossArea * 14)} bh (14 bh/m²)`;
        break;
      case 'spandek':
        coverEstimate = `Spandek/Seng: ± ${decimalId(grossArea, 0, 1)} m² efektif`;
        break;
      case 'genteng_metal':
        coverEstimate = `Genteng Metal (2×4): ± ${Math.ceil(grossArea * 1.6)} lbr (1.6 lbr/m²)`;
        break;
    }

    const formula = `(${decimalId(effLength, 0, 2)}m × ${decimalId(effWidth, 0, 2)}m) / cos(${alpha}°) × (1 + ${wasteFactor}%) = ${decimalId(roundedArea, 0, 2)} m²`;

    const notes = [
      `Luas Datar Teritisan: ${decimalId(flatArea, 0, 2)} m² (Faktor Kemiringan 1/cos: ${decimalId(slopeFactor, 0, 3)})`,
      `Estimasi Profil C75 (Kuda-kuda): ± ${c75Bars6m} btg (@ 6m)`,
      `Estimasi Reng Baja Ringan: ± ${rengBars6m} btg (@ 6m) & Sekrup: ± ${screwPcs} pcs`,
      coverEstimate,
    ];

    onInputsChange?.({
      shape,
      buildingLength,
      buildingWidth,
      overhang,
      angleDeg,
      roofCoverType,
      wasteFactor,
    });

    onResultChange({
      volume: roundedArea,
      unit: 'm²',
      formulaText: formula,
      notes,
    });
  }, [
    shape,
    buildingLength,
    buildingWidth,
    overhang,
    angleDeg,
    roofCoverType,
    wasteFactor,
    onInputsChange,
    onResultChange,
  ]);

  return (
    <div className="space-y-4">
      {/* Roof Shape Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Bentuk / Model Atap
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'pelana', label: 'Pelana (Gable)', desc: '2 Bidang Miring' },
            { id: 'limasan', label: 'Perisai / Limasan (Hip)', desc: '4 Bidang Miring' },
            { id: 'miring_tunggal', label: 'Miring Tunggal (Shed)', desc: '1 Bidang Miring' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setShape(item.id as RoofShape)}
              className={`p-2 text-left rounded-lg border transition-all ${
                shape === item.id
                  ? 'bg-teal-50 border-teal-600 text-teal-900 ring-1 ring-teal-600'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="text-xs font-bold block">{item.label}</span>
              <span className="text-[10px] text-slate-500 block">{item.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dimensions Form */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Home className="w-3.5 h-3.5 text-teal-600" />
          Dimensi Bangunan & Teritisan
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Panjang Bangunan P (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="10.0"
              value={buildingLength}
              onChange={(e) => setBuildingLength(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Lebar Bangunan L (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="7.0"
              value={buildingWidth}
              onChange={(e) => setBuildingWidth(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Panjang Overstek (m)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.80"
              value={overhang}
              onChange={(e) => setOverhang(e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            />
          </div>
        </div>
      </div>

      {/* Slope & Pitch */}
      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-teal-600" />
            Sudut Kemiringan Atap (Slope)
          </span>
          <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
            1/cos({angleDeg}°): {decimalId(1 / Math.cos(((parseNum(angleDeg) || 0) * Math.PI) / 180), 0, 3)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Sudut Kemiringan (°)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                placeholder="30"
                value={angleDeg}
                onChange={(e) => setAngleDeg(e.target.value)}
                className="w-24 h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
              />
              <div className="flex items-center gap-1">
                {['25', '30', '35', '40'].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setAngleDeg(deg)}
                    className={`px-1.5 py-1 rounded text-[10px] border ${
                      angleDeg === deg
                        ? 'bg-teal-100 text-teal-800 border-teal-300 font-bold'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Estimasi Penutup Atap
            </label>
            <select
              value={roofCoverType}
              onChange={(e) =>
                setRoofCoverType(
                  e.target.value as 'genteng_beton' | 'genteng_keramik' | 'spandek' | 'genteng_metal'
                )
              }
              className="w-full h-8 px-2 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-[#0E7490] focus:border-[#0E7490]"
            >
              <option value="genteng_beton">Genteng Beton (±10 bh/m²)</option>
              <option value="genteng_keramik">Genteng Keramik (±14 bh/m²)</option>
              <option value="genteng_metal">Genteng Metal Pasir (±1.6 lbr/m²)</option>
              <option value="spandek">Spandek / Zincalume</option>
            </select>
          </div>
        </div>
      </div>

      {/* Waste Factor */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-slate-600 font-medium flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          Faktor Waste & Overlap Lembaran:
        </span>
        <div className="flex items-center gap-1.5">
          {['0', '5', '8', '10'].map((w) => (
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

