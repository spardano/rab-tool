import { z } from 'zod';

export const ahspCandidateSchema = z.object({
  id: z.string(),
  uraian: z.string(),
  satuan: z.string(),
  divisi: z.string().default(''),
  kategori: z.string().default(''),
  subkategori: z.string().default(''),
  tipe: z.string().default('standar'),
  skor: z.number(),
});

export const ahspSearchResponseSchema = z.object({
  query_ternormalisasi: z.string(),
  ada_hasil_yakin: z.boolean(),
  hasil: z.array(ahspCandidateSchema),
});

export const ahspComponentJenisSchema = z.enum([
  'tenaga_kerja',
  'bahan',
  'alat',
  'analisa',
  'lain_lain',
]).or(z.string());

export const ahspComponentSchema = z.object({
  urutan: z.number(),
  jenis: ahspComponentJenisSchema,
  kode_komponen: z.string().default(''),
  nama_komponen: z.string(),
  satuan: z.string(),
  koefisien: z.number(),
  perlu_cek: z.boolean().default(false),
  nama_shs_cocok: z.string().nullable().optional(),
  harga_satuan: z.number().nullable().optional(),
  status_pencocokan: z.string().nullable().optional(),
});

export const ahspItemDetailSchema = z.object({
  id: z.string(),
  uraian: z.string(),
  satuan: z.string(),
  divisi: z.string().default(''),
  kategori: z.string().default(''),
  subkategori: z.string().default(''),
  tipe: z.string().default('standar'),
  sumber: z.string().default(''),
  ref_permen: z.string().default(''),
  komponen: z.array(ahspComponentSchema),
});

export const itemAhspSchema = z.object({
  id: z.string(),
  uraian: z.string(),
  satuan: z.string(),
  divisi: z.string().default(''),
  kategori: z.string().default(''),
  subkategori: z.string().default(''),
  tipe: z.string().default('standar'),
  sumber: z.string().nullable().optional(),
  ref_permen: z.string().nullable().optional(),
  jumlah_komponen: z.number().nullable().optional(),
});

export const responsePaginatedItemsSchema = z.object({
  total: z.number(),
  page: z.number(),
  page_size: z.number(),
  total_pages: z.number(),
  items: z.array(itemAhspSchema),
});

export interface FetchAhspItemsParams {
  page?: number;
  page_size?: number;
  kategori?: string | null;
  divisi?: string | null;
}

export type ItemAhsp = z.infer<typeof itemAhspSchema>;
export type ResponsePaginatedItems = z.infer<typeof responsePaginatedItemsSchema>;
export type AhspCandidate = z.infer<typeof ahspCandidateSchema>;
export type AhspSearchResponse = z.infer<typeof ahspSearchResponseSchema>;
export type AhspComponent = z.infer<typeof ahspComponentSchema>;
export type AhspItemDetail = z.infer<typeof ahspItemDetailSchema>;
