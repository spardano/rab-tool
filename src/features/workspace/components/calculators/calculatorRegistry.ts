import { CalculatorModuleDefinition } from './types';

export type NormalizedUnit = 'kg' | 'm2' | 'm3' | 'm' | 'unit' | 'other';

export function normalizeUnit(satuan: string): NormalizedUnit {
  if (!satuan) return 'other';
  const s = satuan.toLowerCase().trim();
  if (s === 'kg' || s === 'kilogram' || s === 'kg.' || s === 'kgs') return 'kg';
  if (
    s === 'm2' ||
    s === 'm²' ||
    s.includes('meter persegi') ||
    s === 'm^2' ||
    s === 'meter2' ||
    s === 'm 2'
  )
    return 'm2';
  if (
    s === 'm3' ||
    s === 'm³' ||
    s.includes('meter kubik') ||
    s === 'm^3' ||
    s === 'meter3' ||
    s === 'm 3'
  )
    return 'm3';
  if (
    s === 'm' ||
    s === "m'" ||
    s === 'm1' ||
    s.includes('meter lari') ||
    s === 'meter'
  )
    return 'm';
  if (
    s === 'titik' ||
    s === 'unit' ||
    s === 'bh' ||
    s === 'buah' ||
    s === 'set' ||
    s === 'btg' ||
    s === 'batang'
  )
    return 'unit';
  return 'other';
}

export const CALCULATOR_MODULES: CalculatorModuleDefinition[] = [
  {
    id: 'rebar',
    title: 'Penulangan Beton (SNI)',
    subtitle: 'Kolom, Balok, Sloof, Plat (SNI 2847)',
    outputUnit: 'kg',
    displayUnit: 'kg',
    iconName: 'Shield',
  },
  {
    id: 'wall',
    title: 'Pasangan Dinding',
    subtitle: 'Bata / Hebel & Pengurangan Bukaan',
    outputUnit: 'm2',
    displayUnit: 'm²',
    iconName: 'Layers',
  },
  {
    id: 'roof',
    title: 'Pemasangan Atap',
    subtitle: 'Pelana, Limasan, Kemiringan & Teritisan',
    outputUnit: 'm2',
    displayUnit: 'm²',
    iconName: 'Home',
  },
  {
    id: 'generic',
    title: 'Geometri Umum',
    subtitle: 'Balok, Trapesium, Silinder, Linier',
    outputUnit: 'general',
    displayUnit: 'm³/m²/m\'',
    iconName: 'Box',
  },
];

/**
 * Returns the list of modules that match the item's target unit.
 * If the unit has no specific specialized modules (e.g. m3 or m'),
 * it falls back automatically to the general geometry module.
 */
export function getModulesForUnit(satuan: string): CalculatorModuleDefinition[] {
  const norm = normalizeUnit(satuan);

  if (norm === 'kg') {
    return CALCULATOR_MODULES.filter((m) => m.outputUnit === 'kg');
  }

  if (norm === 'm2') {
    return CALCULATOR_MODULES.filter(
      (m) => m.outputUnit === 'm2' || m.id === 'generic'
    );
  }

  // Fallback for m3, m', unit, or other: Generic geometry
  return CALCULATOR_MODULES.filter((m) => m.id === 'generic');
}

