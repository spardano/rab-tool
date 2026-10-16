import { describe, it, expect } from 'vitest';
import {
  itemTotal,
  categoryTotal,
  projectTotals,
  getCategoryLetter,
} from '../src/features/projects/selectors';
import { Project, WorkItem, Category } from '../src/features/projects/types';

describe('selectors', () => {
  it('calculates itemTotal with null volume or price as 0', () => {
    const itemWithNullVolume: WorkItem = {
      id: 'item-1',
      status: 'draft',
      ahspId: null,
      uraian: 'Test',
      uraianAsli: 'Test',
      satuan: 'm2',
      volume: null,
      hargaSatuan: 50000,
      manual: false,
    };

    const itemWithNullPrice: WorkItem = {
      id: 'item-2',
      status: 'draft',
      ahspId: null,
      uraian: 'Test',
      uraianAsli: 'Test',
      satuan: 'm2',
      volume: 10,
      hargaSatuan: null,
      manual: false,
    };

    const itemFilled: WorkItem = {
      id: 'item-3',
      status: 'filled',
      ahspId: '3.7.3',
      uraian: 'Plesteran',
      uraianAsli: 'Pemasangan 1 m2 Plesteran',
      satuan: 'm2',
      volume: 120,
      hargaSatuan: 70280,
      manual: false,
    };

    expect(itemTotal(itemWithNullVolume)).toBe(0);
    expect(itemTotal(itemWithNullPrice)).toBe(0);
    expect(itemTotal(itemFilled)).toBe(8433600);
  });

  it('computes categoryTotal correctly', () => {
    const category: Category = {
      id: 'cat-1',
      nama: 'Pekerjaan Plesteran',
      items: [
        {
          id: 'i1',
          status: 'filled',
          ahspId: '3.7.3',
          uraian: 'Plesteran 1:3',
          uraianAsli: 'Pemasangan...',
          satuan: 'm2',
          volume: 120,
          hargaSatuan: 70280,
          manual: false,
        },
      ],
    };

    expect(categoryTotal(category)).toBe(8433600);
  });

  it('computes projectTotals correctly with subtotal, PPN, and total', () => {
    const project: Project = {
      id: 'proj-1',
      nama: 'Rehabilitasi Gedung Kantor Kelurahan',
      provinsi: 'Riau',
      kotaKab: 'Kota Pekanbaru',
      tahunAnggaran: 2026,
      daftarHarga: 'Pekanbaru, 2026',
      ppnPersen: 11,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      categories: [
        {
          id: 'cat-A',
          nama: 'Pekerjaan Persiapan',
          items: [],
        },
        {
          id: 'cat-B',
          nama: 'Pekerjaan Plesteran',
          items: [
            {
              id: 'it-1',
              status: 'filled',
              ahspId: '3.7.3',
              uraian: 'Plesteran 1SP : 3PP Tebal 15 mm',
              uraianAsli: 'Pemasangan 1 m2 Plesteran 1SP : 3PP Tebal 15mm',
              satuan: 'm2',
              volume: 120,
              hargaSatuan: 70280,
              manual: false,
            },
          ],
        },
      ],
    };

    const totals = projectTotals(project);
    expect(totals.subtotal).toBe(8433600);
    expect(totals.ppnAmount).toBe(927696);
    expect(totals.totalRab).toBe(9361296);
    expect(totals.categoryTotals['cat-A']).toBe(0);
    expect(totals.categoryTotals['cat-B']).toBe(8433600);
  });

  it('derives category letters correctly', () => {
    expect(getCategoryLetter(0)).toBe('A');
    expect(getCategoryLetter(1)).toBe('B');
    expect(getCategoryLetter(25)).toBe('Z');
    expect(getCategoryLetter(26)).toBe('AA');
  });
});
