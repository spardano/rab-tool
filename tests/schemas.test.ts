import { describe, it, expect } from 'vitest';
import {
  ahspSearchResponseSchema,
  ahspItemDetailSchema,
} from '../src/features/ahsp-search/api/schemas';

describe('schemas', () => {
  it('accepts a valid sample search response', () => {
    const validSample = {
      query_ternormalisasi: 'plesteran rasio_1_3',
      ada_hasil_yakin: true,
      hasil: [
        {
          id: '3.7.3',
          uraian: 'Pemasangan 1 m2 Plesteran 1SP : 3PP Tebal 15mm',
          satuan: 'm2',
          divisi: 'PEKERJAAN ARSITEKTUR',
          kategori: 'PEKERJAAN PLESTERAN DAN ACIAN',
          subkategori: '',
          tipe: 'standar',
          skor: 0.712,
        },
      ],
    };

    const result = ahspSearchResponseSchema.safeParse(validSample);
    expect(result.success).toBe(true);
  });

  it('rejects a response missing "hasil"', () => {
    const invalidSample = {
      query_ternormalisasi: 'plesteran rasio_1_3',
      ada_hasil_yakin: true,
    };

    const result = ahspSearchResponseSchema.safeParse(invalidSample);
    expect(result.success).toBe(false);
  });

  it('accepts a valid sample item detail response', () => {
    const validDetail = {
      id: '3.7.3',
      uraian: 'Pemasangan 1 m2 Plesteran 1SP : 3PP Tebal 15mm',
      satuan: 'm2',
      divisi: 'PEKERJAAN ARSITEKTUR',
      kategori: 'PEKERJAAN PLESTERAN DAN ACIAN',
      subkategori: '',
      tipe: 'standar',
      sumber: 'Permen PUPR',
      ref_permen: '',
      komponen: [
        {
          urutan: 1,
          jenis: 'tenaga_kerja',
          kode_komponen: 'L.01',
          nama_komponen: 'Pekerja',
          satuan: 'OH',
          koefisien: 0.2,
          perlu_cek: false,
        },
      ],
    };

    const result = ahspItemDetailSchema.safeParse(validDetail);
    expect(result.success).toBe(true);
  });
});
