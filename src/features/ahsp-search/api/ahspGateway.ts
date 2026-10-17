import { env } from '@/shared/config/env';
import { fetchAhspItems, fetchItemDetail, fetchSearch } from './ahspClient';
import { mockGetAhspItems, mockGetItem, mockSearch } from './ahspMock';
import { AhspItemDetail, AhspSearchResponse, FetchAhspItemsParams, ResponsePaginatedItems } from './schemas';

// Track fallback to mock mode across app lifecycle
let demoModeActive = env.useMock;
const listeners = new Set<(isDemo: boolean) => void>();

export function getIsDemoMode(): boolean {
  return demoModeActive;
}

export function subscribeDemoMode(callback: (isDemo: boolean) => void): () => void {
  listeners.add(callback);
  callback(demoModeActive);
  return () => {
    listeners.delete(callback);
  };
}

export function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (!err) return false;
  if (typeof DOMException !== 'undefined' && err instanceof DOMException && err.name === 'AbortError') {
    return true;
  }
  if (err instanceof Error) {
    return err.name === 'AbortError' || err.message?.toLowerCase().includes('abort');
  }
  if (typeof err === 'object' && 'name' in err && (err as { name: string }).name === 'AbortError') {
    return true;
  }
  return false;
}

function activateDemoMode(): void {
  if (!demoModeActive) {
    demoModeActive = true;
    listeners.forEach((fn) => fn(true));
  }
}

function deactivateDemoMode(): void {
  if (demoModeActive && !env.useMock) {
    demoModeActive = false;
    listeners.forEach((fn) => fn(false));
  }
}

export async function searchAhsp(
  query: string,
  limit?: number,
  signal?: AbortSignal
): Promise<AhspSearchResponse> {
  if (env.useMock) {
    return mockSearch(query, limit, signal);
  }

  try {
    const result = await fetchSearch(query, limit, signal);
    deactivateDemoMode();
    return result;
  } catch (err: unknown) {
    // If it's an intentional user cancellation, don't fallback to demo mode
    if (isAbortError(err, signal)) {
      throw err;
    }

    // Network failure or connection refused -> activate fallback to mock mode
    console.warn('Gagal terhubung ke API AHSP, beralih ke Mode demo.', err);
    activateDemoMode();
    return mockSearch(query, limit, signal);
  }
}

export async function getItemAhsp(
  id: string,
  signal?: AbortSignal
): Promise<AhspItemDetail> {
  if (env.useMock) {
    return mockGetItem(id, signal);
  }

  try {
    const result = await fetchItemDetail(id, signal);
    deactivateDemoMode();
    return result;
  } catch (err: unknown) {
    if (isAbortError(err, signal)) {
      throw err;
    }
    console.warn('Gagal memuat detail item dari API AHSP, beralih ke Mode demo.', err);
    activateDemoMode();
    return mockGetItem(id, signal);
  }
}

export async function getAhspItems(
  params?: FetchAhspItemsParams,
  signal?: AbortSignal
): Promise<ResponsePaginatedItems> {
  if (env.useMock) {
    return mockGetAhspItems(params, signal);
  }

  try {
    const result = await fetchAhspItems(params, signal);
    deactivateDemoMode();
    return result;
  } catch (err: unknown) {
    if (isAbortError(err, signal)) {
      throw err;
    }
    console.warn('Gagal memuat daftar AHSP dari API, beralih ke Mode demo.', err);
    activateDemoMode();
    return mockGetAhspItems(params, signal);
  }
}

