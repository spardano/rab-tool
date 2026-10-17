import { env } from '@/shared/config/env';
import { RESULT_LIMIT } from '../constants';
import {
  AhspItemDetail,
  AhspSearchResponse,
  FetchAhspItemsParams,
  ItemAhsp,
  ResponsePaginatedItems,
  ahspItemDetailSchema,
  ahspSearchResponseSchema,
  responsePaginatedItemsSchema,
} from './schemas';

function getEndpointUrl(path: string): URL {
  if (typeof window !== 'undefined') {
    const rawUrl = env.apiBaseUrl?.trim();
    if (!rawUrl || rawUrl === 'http://127.0.0.1:8000' || rawUrl === 'http://localhost:8000') {
      return new URL(path, window.location.origin);
    }
    return new URL(path, rawUrl);
  }
  return new URL(path, env.apiBaseUrl || 'http://127.0.0.1:8000');
}

export async function fetchAhspItems(
  params?: FetchAhspItemsParams,
  signal?: AbortSignal
): Promise<ResponsePaginatedItems> {
  const url = getEndpointUrl('/ahsp-items');
  if (params?.page) {
    url.searchParams.set('page', String(params.page));
  }
  if (params?.page_size) {
    url.searchParams.set('page_size', String(params.page_size));
  }
  if (params?.kategori) {
    url.searchParams.set('kategori', params.kategori);
  }
  if (params?.divisi) {
    url.searchParams.set('divisi', params.divisi);
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat daftar AHSP (HTTP ${response.status})`);
  }

  const json = await response.json();
  const parsed = responsePaginatedItemsSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Format data daftar AHSP tidak valid.');
  }

  return parsed.data;
}

export async function fetchSearch(
  query: string,
  limit = RESULT_LIMIT,
  signal?: AbortSignal
): Promise<AhspSearchResponse> {
  const url = getEndpointUrl('/search');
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
  const url = getEndpointUrl(`/items/${encodedId}`);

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
