import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Calculator,
  Check,
  Shield,
  Layers,
  Home,
  Box,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { decimalId } from '@/shared/lib/format';
import { WorkItem, useProjectsStore } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';
import {
  CalculatorResult,
} from './calculators/types';
import {
  CALCULATOR_MODULES,
  getModulesForUnit,
  normalizeUnit,
} from './calculators/calculatorRegistry';
import { RebarCalculator } from './calculators/RebarCalculator';
import { RoofCalculator } from './calculators/RoofCalculator';
import { WallCalculator } from './calculators/WallCalculator';
import { GenericGeometryCalculator } from './calculators/GenericGeometryCalculator';
import { Rebar3DViewer } from './calculators/visualizers/Rebar3DViewer';
import { Roof3DViewer } from './calculators/visualizers/Roof3DViewer';
import { Wall3DViewer } from './calculators/visualizers/Wall3DViewer';
import { Generic3DViewer } from './calculators/visualizers/Generic3DViewer';

export interface VolumeCalculatorModalProps {
  projectId: string;
  categoryId: string;
  item: WorkItem;
}

export const VolumeCalculatorModal: React.FC<VolumeCalculatorModalProps> = ({
  projectId,
  categoryId,
  item,
}) => {
  const { isVolumeCalculatorOpen, closeVolumeCalculator } = useWorkspaceUi();
  const updateItem = useProjectsStore((s) => s.updateItem);

  // Available modules based on strict unit matching
  const matchingModules = useMemo(
    () => getModulesForUnit(item.satuan),
    [item.satuan]
  );

  // Toggle to show all modules if user desires
  const [showAllModules, setShowAllModules] = useState<boolean>(false);
  const displayedModules = showAllModules ? CALCULATOR_MODULES : matchingModules;

  // Active module ID
  const [activeModuleId, setActiveModuleId] = useState<string>(() => {
    if (item.volumeCalculation?.moduleId) {
      return item.volumeCalculation.moduleId;
    }
    return matchingModules[0]?.id || 'generic';
  });

  // Track active inputs & result from currently selected module
  const [currentInputs, setCurrentInputs] = useState<Record<string, any>>(() => {
    return item.volumeCalculation?.inputs || {};
  });

  const [currentResult, setCurrentResult] = useState<CalculatorResult>({
    volume: item.volume ?? 0,
    unit: item.satuan || 'satuan',
    formulaText: item.volumeCalculation?.formulaText || '',
  });

  // Reset or select appropriate module when item or modal changes
  useEffect(() => {
    if (isVolumeCalculatorOpen) {
      if (item.volumeCalculation?.moduleId) {
        setActiveModuleId(item.volumeCalculation.moduleId);
        setCurrentInputs(item.volumeCalculation.inputs || {});
      } else {
        setActiveModuleId(matchingModules[0]?.id || 'generic');
        setCurrentInputs({});
      }
    }
  }, [isVolumeCalculatorOpen, item.id, item.volumeCalculation, matchingModules]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isVolumeCalculatorOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeVolumeCalculator();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVolumeCalculatorOpen, closeVolumeCalculator]);

  if (!isVolumeCalculatorOpen) {
    return null;
  }

  const handleApply = () => {
    updateItem(projectId, categoryId, item.id, {
      volume: currentResult.volume,
      volumeCalculation: {
        moduleId: activeModuleId,
        inputs: currentInputs,
        formulaText: currentResult.formulaText,
      },
    });
    closeVolumeCalculator();
  };

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shield':
        return <Shield className="w-4 h-4 text-amber-600" />;
      case 'Layers':
        return <Layers className="w-4 h-4 text-emerald-600" />;
      case 'Home':
        return <Home className="w-4 h-4 text-blue-600" />;
      default:
        return <Box className="w-4 h-4 text-teal-600" />;
    }
  };

  const activeModuleDef = CALCULATOR_MODULES.find((m) => m.id === activeModuleId);
  const normalizedTargetUnit = normalizeUnit(item.satuan);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calculator-modal-title"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl xl:max-w-6xl overflow-hidden flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="calculator-modal-title" className="text-base font-bold text-slate-900">
                  Kalkulator Volume Modular & Visualisasi 3D
                </h2>
                <span className="text-[10px] font-mono font-bold bg-teal-100 text-teal-900 px-2 py-0.5 rounded-full border border-teal-200">
                  Satuan Target: {item.satuan || 'satuan'}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                Item: <span className="font-semibold text-slate-700">{item.uraian}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeVolumeCalculator}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors shrink-0"
            aria-label="Tutup kalkulator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Module Switcher Tabs (Strictly filtered by item unit) */}
        <div className="p-2 sm:px-6 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            {displayedModules.map((mod) => {
              const isSelected = activeModuleId === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setActiveModuleId(mod.id);
                    if (item.volumeCalculation?.moduleId === mod.id) {
                      setCurrentInputs(item.volumeCalculation.inputs || {});
                    } else {
                      setCurrentInputs({});
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80 ring-1 ring-slate-900/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {getModuleIcon(mod.iconName)}
                  <span>{mod.title}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ({mod.displayUnit})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Optional Toggle to browse all modules if needed */}
          <button
            type="button"
            onClick={() => setShowAllModules((prev) => !prev)}
            className="text-[11px] text-slate-500 hover:text-teal-800 flex items-center gap-1 shrink-0 px-2.5 py-1 rounded-md hover:bg-slate-200/50 transition-colors ml-auto font-medium"
            title="Ganti filter modul"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span className="hidden sm:inline">
              {showAllModules ? 'Hanya Sesuai Satuan' : 'Semua Modul'}
            </span>
          </button>
        </div>

        {/* Main Body: Responsive Split View (Form Kiri, 3D Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 overflow-y-auto flex-1">
          {/* Left Column: Form & Calculation Summary (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-4">
            {activeModuleId === 'rebar' && (
              <RebarCalculator
                itemSatuan={item.satuan}
                initialInputs={
                  item.volumeCalculation?.moduleId === 'rebar'
                    ? item.volumeCalculation.inputs
                    : undefined
                }
                onInputsChange={setCurrentInputs}
                onResultChange={setCurrentResult}
              />
            )}

            {activeModuleId === 'wall' && (
              <WallCalculator
                itemSatuan={item.satuan}
                initialInputs={
                  item.volumeCalculation?.moduleId === 'wall'
                    ? item.volumeCalculation.inputs
                    : undefined
                }
                onInputsChange={setCurrentInputs}
                onResultChange={setCurrentResult}
              />
            )}

            {activeModuleId === 'roof' && (
              <RoofCalculator
                itemSatuan={item.satuan}
                initialInputs={
                  item.volumeCalculation?.moduleId === 'roof'
                    ? item.volumeCalculation.inputs
                    : undefined
                }
                onInputsChange={setCurrentInputs}
                onResultChange={setCurrentResult}
              />
            )}

            {activeModuleId === 'generic' && (
              <GenericGeometryCalculator
                itemSatuan={item.satuan}
                defaultPreset={normalizedTargetUnit === 'm2' ? 'area' : 'box'}
                initialInputs={
                  item.volumeCalculation?.moduleId === 'generic'
                    ? item.volumeCalculation.inputs
                    : undefined
                }
                onInputsChange={setCurrentInputs}
                onResultChange={setCurrentResult}
              />
            )}

            {/* Live Calculation Preview Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-teal-950 text-white shadow-sm space-y-2 mt-2">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 block">
                    Hasil Kalkulasi Volume ({activeModuleDef?.title})
                  </span>
                  <span className="text-xs text-slate-200 font-mono mt-1 block truncate">
                    {currentResult.formulaText || 'Menghitung...'}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black text-teal-300 tracking-tight">
                    {decimalId(currentResult.volume, 0, 2)}
                  </span>
                  <span className="text-xs font-semibold text-teal-100/90 ml-1.5">
                    {currentResult.unit || item.satuan}
                  </span>
                </div>
              </div>

              {/* Technical SNI & Material Notes */}
              {currentResult.notes && currentResult.notes.length > 0 && (
                <div className="pt-2 border-t border-teal-800/60 space-y-1 text-[11px] text-teal-100/80">
                  {currentResult.notes.map((note, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-teal-400 shrink-0" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: 3D Visualization Viewer (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col min-h-[350px] lg:min-h-[460px]">
            {activeModuleId === 'rebar' && <Rebar3DViewer inputs={currentInputs} />}
            {activeModuleId === 'roof' && <Roof3DViewer inputs={currentInputs} />}
            {activeModuleId === 'wall' && <Wall3DViewer inputs={currentInputs} />}
            {activeModuleId === 'generic' && <Generic3DViewer inputs={currentInputs} />}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            * Parameter & model 3D akan disimpan otomatis ke item untuk memudahkan revisi.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="secondary" onClick={closeVolumeCalculator}>
              Batal
            </Button>
            <Button
              variant="primary"
              onClick={handleApply}
              disabled={currentResult.volume <= 0}
              icon={<Check className="w-4 h-4" />}
            >
              Terapkan ke Volume ({decimalId(currentResult.volume, 0, 2)} {item.satuan})
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
