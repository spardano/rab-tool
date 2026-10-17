import { describe, it, expect } from 'vitest';
import {
  responsePaginatedItemsSchema,
  itemAhspSchema,
} from '../src/features/ahsp-search/api/schemas';
import { mockGetAhspItems } from '../src/features/ahsp-search/api/ahspMock';

describe('ahsp-items schemas & mock', () => {
  it('validates a paginated items response', () => {
    const sample = {
      total: 2596,
      page: 1,
      page_size: 2,
      total_pages: 1298,
      items: [
        {
          id: '1.1.1.1',
          uraian: 'Pembuatan 1 m’ Pagar Sementara Kayu',
          satuan: "m'",
          divisi: 'PERSIAPAN LAPANGAN/SITE WORK',
          kategori: 'PEKERJAAN PERSIAPAN',
          subkategori: 'Pagar',
          tipe: 'standar',
          sumber: 'SE Dirjen Bina Konstruksi',
          ref_permen: null,
          jumlah_komponen: 13,
        },
      ],
    };

    const parsed = responsePaginatedItemsSchema.safeParse(sample);
    expect(parsed.success).toBe(true);
  });

  it('correctly handles mockGetAhspItems with pagination', async () => {
    const result = await mockGetAhspItems({ page: 1, page_size: 2 });
    expect(result.items.length).toBeLessThanOrEqual(2);
    expect(result.total).toBeGreaterThan(0);
    expect(result.page).toBe(1);
    expect(result.page_size).toBe(2);
  });
});

