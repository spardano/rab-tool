import { describe, it, expect } from 'vitest';
import { AhspComponent } from '../src/features/ahsp-search';

describe('Item Price Breakdown Calculations', () => {
  const sampleComponents: AhspComponent[] = [
    {
      urutan: 1,
      jenis: 'tenaga_kerja',
      kode_komponen: 'L.01',
      nama_komponen: 'Pekerja',
      satuan: 'OH',
      koefisien: 0.2,
      perlu_cek: false,
      harga_satuan: 100000,
      status_pencocokan: 'Exact Match',
    },
    {
      urutan: 2,
      jenis: 'tenaga_kerja',
      kode_komponen: 'L.02',
      nama_komponen: 'Tukang Cat',
      satuan: 'OH',
      koefisien: 0.1,
      perlu_cek: false,
      harga_satuan: 120000,
      status_pencocokan: 'Exact Match',
    },
    {
      urutan: 3,
      jenis: 'bahan',
      kode_komponen: 'M.01',
      nama_komponen: 'Cat Tembok',
      satuan: 'kg',
      koefisien: 0.26,
      perlu_cek: true,
      harga_satuan: null,
      status_pencocokan: 'Unmatched',
    },
  ];

  it('calculates grand total with default prices', () => {
    const total = sampleComponents.reduce((acc, comp) => {
      const price = typeof comp.harga_satuan === 'number' ? comp.harga_satuan : 0;
      return acc + comp.koefisien * price;
    }, 0);

    // L.01: 0.2 * 100000 = 20000
    // L.02: 0.1 * 120000 = 12000
    // M.01: 0.26 * 0 = 0
    // Total = 32000
    expect(Math.round(total)).toBe(32000);
  });

  it('calculates grand total when custom component price is provided', () => {
    const customPrices: Record<string, number> = {
      'M.01': 50000, // User manually fills missing price
    };

    const total = sampleComponents.reduce((acc, comp) => {
      const key = comp.kode_komponen || comp.nama_komponen || String(comp.urutan);
      const price =
        customPrices[key] !== undefined
          ? customPrices[key]
          : typeof comp.harga_satuan === 'number'
          ? comp.harga_satuan
          : 0;
      return acc + comp.koefisien * price;
    }, 0);

    // L.01: 0.2 * 100000 = 20000
    // L.02: 0.1 * 120000 = 12000
    // M.01: 0.26 * 50000 = 13000
    // Total = 45000
    expect(Math.round(total)).toBe(45000);
  });

  it('handles user editing an existing standard price', () => {
    const customPrices: Record<string, number> = {
      'L.01': 150000, // User adjusts worker rate from 100k to 150k
    };

    const total = sampleComponents.reduce((acc, comp) => {
      const key = comp.kode_komponen || comp.nama_komponen || String(comp.urutan);
      const price =
        customPrices[key] !== undefined
          ? customPrices[key]
          : typeof comp.harga_satuan === 'number'
          ? comp.harga_satuan
          : 0;
      return acc + comp.koefisien * price;
    }, 0);

    // L.01: 0.2 * 150000 = 30000
    // L.02: 0.1 * 120000 = 12000
    // M.01: 0
    // Total = 42000
    expect(Math.round(total)).toBe(42000);
  });
});

