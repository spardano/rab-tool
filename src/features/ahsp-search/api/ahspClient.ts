import { env } from '@/shared/config/env';
import { RESULT_LIMIT } from '../constants';
import {
  AhspItemDetail,
  AhspSearchResponse,
  ahspItemDetailSchema,
  ahspSearchResponseSchema,
} from './schemas';

export async function fetchSearch(
  query: string,
  limit = RESULT_LIMIT,
  signal?: AbortSignal
): Promise<AhspSearchResponse> {
  const url = new URL('/search', env.apiBaseUrl);
  url.searchParams.set('q', query);
  url.searchParams.set('k', String(limit));

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat hasil pencarian (HTTP ${response.status})`);
  }

  const json = await response.json();
  const parsed = ahspSearchResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Format data hasil pencarian tidak valid.');
  }

  return parsed.data;
}

export async function fetchItemDetail(
  id: string,
  signal?: AbortSignal
): Promise<AhspItemDetail> {
  const encodedId = encodeURIComponent(id);
  const url = new URL(`/items/${encodedId}`, env.apiBaseUrl);

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Item AHSP "${id}" tidak ditemukan.`);
    }
    throw new Error(`Gagal memuat rincian item (HTTP ${response.status})`);
  }

  const json = await response.json();
  const parsed = ahspItemDetailSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Format data rincian item tidak valid.');
  }

  return parsed.data;
}
