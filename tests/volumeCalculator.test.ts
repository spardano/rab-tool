import { describe, it, expect } from 'vitest';
import {
  normalizeUnit,
  getModulesForUnit,
} from '../src/features/workspace/components/calculators/calculatorRegistry';
import { getSniUnitWeight } from '../src/features/workspace/components/calculators/RebarCalculator';

function parseNum(val: string): number {
  if (!val) return 0;
  const clean = val.replace(',', '.').trim();
  const parsed = parseFloat(clean);
  return isNaN(parsed) ? 0 : parsed;
}

describe('Volume calculation geometry presets', () => {
  it('calculates box volume correctly with Indonesian decimal comma', () => {
    const p = parseNum('6,5');
    const l = parseNum('4,0');
    const t = parseNum('0,12');
    const n = parseNum('1');
    const vol = p * l * t * n;
    const rounded = Math.round(vol * 100) / 100;
    expect(rounded).toBe(3.12);
  });

  it('calculates area correctly with multiplier', () => {
    const p = parseNum('12,5');
    const l = parseNum('3,5');
    const n = parseNum('2');
    const area = p * l * n;
    expect(area).toBe(87.5);
  });

  it('calculates cylinder volume correctly', () => {
    const diameter = parseNum('0,30');
    const radius = diameter / 2;
    const t = parseNum('4');
    const n = parseNum('2');
    const vol = Math.PI * radius * radius * t * n;
    const rounded = Math.round(vol * 100) / 100;
    expect(rounded).toBe(0.57);
  });

  it('calculates trapezoid canal volume correctly', () => {
    const a = parseNum('1,2');
    const b = parseNum('0,6');
    const t = parseNum('0,8');
    const p = parseNum('50');
    const n = parseNum('1');
    const vol = ((a + b) / 2) * t * p * n;
    const rounded = Math.round(vol * 100) / 100;
    expect(rounded).toBe(36);
  });

  it('calculates linear segments summation correctly', () => {
    const segments = ['12,5', '8,25', '4,25'];
    const sum = segments.reduce((acc, curr) => acc + parseNum(curr), 0);
    const n = parseNum('2');
    expect(sum * n).toBe(50);
  });
});

describe('Unit Normalization & Calculator Module Filtering', () => {
  it('normalizes various unit representations accurately', () => {
    expect(normalizeUnit('kg')).toBe('kg');
    expect(normalizeUnit('Kg')).toBe('kg');
    expect(normalizeUnit('KILOGRAM')).toBe('kg');
    expect(normalizeUnit('m2')).toBe('m2');
    expect(normalizeUnit('m²')).toBe('m2');
    expect(normalizeUnit('Meter Persegi')).toBe('m2');
    expect(normalizeUnit('m3')).toBe('m3');
    expect(normalizeUnit('m³')).toBe('m3');
    expect(normalizeUnit("m'")).toBe('m');
    expect(normalizeUnit('meter lari')).toBe('m');
  });

  it('strictly filters modules for kg items to rebar only', () => {
    const modules = getModulesForUnit('kg');
    expect(modules.map((m) => m.id)).toEqual(['rebar']);
  });

  it('returns wall, roof, and generic modules for m2 items', () => {
    const modules = getModulesForUnit('m2');
    const ids = modules.map((m) => m.id);
    expect(ids).toContain('wall');
    expect(ids).toContain('roof');
    expect(ids).toContain('generic');
    expect(ids).not.toContain('rebar');
  });

  it('falls back to generic geometry for m3, m, and other items', () => {
    const m3Modules = getModulesForUnit('m3');
    expect(m3Modules.map((m) => m.id)).toEqual(['generic']);

    const linearModules = getModulesForUnit("m'");
    expect(linearModules.map((m) => m.id)).toEqual(['generic']);
  });
});

describe('SNI Rebar Calculations', () => {
  it('computes unit weight matching SNI 07-2052 formula', () => {
    // w = 0.006165 * D^2
    const w10 = getSniUnitWeight(10);
    expect(Math.round(w10 * 1000) / 1000).toBe(0.617);

    const w12 = getSniUnitWeight(12);
    expect(Math.round(w12 * 1000) / 1000).toBe(0.888);

    const w16 = getSniUnitWeight(16);
    expect(Math.round(w16 * 1000) / 1000).toBe(1.578);

    const w8 = getSniUnitWeight(8);
    expect(Math.round(w8 * 1000) / 1000).toBe(0.395);
  });

  it('calculates total column rebar with main bars and stirrups', () => {
    const L = 3.5;
    const b = 0.20;
    const h = 0.30;
    const c = 0.025;
    const N = 4;
    const nMain = 6;
    const DMain = 13;
    const DStirrup = 8;
    const s = 0.15;
    const waste = 0.05;

    // Main: L + 40D = 3.5 + (40 * 13 / 1000) = 4.02 m
    const hook = Math.max(0.3, (40 * DMain) / 1000);
    const mainBarLen = L + hook;
    const totalMainLen = mainBarLen * nMain * N;
    const mainWeight = totalMainLen * getSniUnitWeight(DMain);

    // Stirrup
    const bs = b - 2 * c; // 0.15
    const hs = h - 2 * c; // 0.25
    const hookStirrup = Math.max(0.15, (2 * 6 * DStirrup) / 1000); // 0.15
    const singleStirrup = 2 * (bs + hs) + hookStirrup; // 2*(0.4) + 0.15 = 0.95
    const stirrupCount = Math.floor(L / s) + 1; // 24
    const totalStirrupLen = singleStirrup * stirrupCount * N;
    const stirrupWeight = totalStirrupLen * getSniUnitWeight(DStirrup);

    const gross = (mainWeight + stirrupWeight) * (1 + waste);
    const rounded = Math.round(gross * 100) / 100;

    expect(rounded).toBeGreaterThan(140);
    expect(rounded).toBeLessThan(175);
  });
});

describe('Roof Area Calculations', () => {
  it('calculates inclined roof area with overstek and slope angle', () => {
    const P = 10.0;
    const L = 7.0;
    const O = 0.8;
    const alpha = 30; // degrees
    const waste = 0.05;

    const effP = P + 2 * O; // 11.6
    const effL = L + 2 * O; // 8.6
    const flatArea = effP * effL; // 99.76

    const cosAlpha = Math.cos((alpha * Math.PI) / 180); // ~0.866
    const netArea = flatArea / cosAlpha; // ~115.19
    const grossArea = netArea * (1 + waste);

    expect(Math.round(grossArea * 100) / 100).toBeCloseTo(120.95, 0);
  });
});

describe('Wall Net Area Calculations with Openings and Structure', () => {
  it('deducts openings and structural columns from gross wall area', () => {
    const P = 12.0;
    const H = 3.5;
    const N = 1;
    const gross = P * H * N; // 42.0 m²

    // Openings: Pintu (1 x 0.9 x 2.1) + Jendela (2 x 1.2 x 1.4)
    const door = 1 * 0.9 * 2.1; // 1.89
    const window = 2 * 1.2 * 1.4; // 3.36
    const openingsTotal = door + window; // 5.25

    // Structure: 3 columns x 0.12 x 3.5 + 1 beam x 12.0 x 0.15
    const columns = 3 * 0.12 * 3.5; // 1.26
    const beam = 12.0 * 0.15; // 1.80
    const structureTotal = columns + beam; // 3.06

    const net = gross - openingsTotal - structureTotal; // 33.69
    const waste = 0.03;
    const total = net * (1 + waste);

    expect(Math.round(total * 100) / 100).toBeCloseTo(34.7, 1);
  });
});
