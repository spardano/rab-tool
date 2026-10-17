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

  it('accepts item detail with pricing and matching status fields', () => {
    const detailWithPricing = {
      id: '3.8.21',
      uraian: 'Pengecatan 1 m2 Cat Epoxy Tebal 2 mm',
      satuan: 'm2',
      divisi: 'PEKERJAAN ARSITEKTUR',
      kategori: 'PEKERJAAN PENGECATAN',
      subkategori: '',
      tipe: 'standar',
      sumber: 'SE Dirjen Bina Konstruksi',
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
          nama_shs_cocok: 'Pekerja',
          harga_satuan: 100000.0,
          status_pencocokan: 'Match by Kode',
        },
        {
          urutan: 2,
          jenis: 'bahan',
          kode_komponen: '',
          nama_komponen: 'Cat Epoxy',
          satuan: 'kg',
          koefisien: 1.0,
          perlu_cek: true,
          nama_shs_cocok: null,
          harga_satuan: null,
          status_pencocokan: 'Unmatched',
        },
      ],
    };

    const result = ahspItemDetailSchema.safeParse(detailWithPricing);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.komponen[0].harga_satuan).toBe(100000.0);
      expect(result.data.komponen[0].status_pencocokan).toBe('Match by Kode');
      expect(result.data.komponen[1].perlu_cek).toBe(true);
      expect(result.data.komponen[1].harga_satuan).toBeNull();
    }
  });
});
