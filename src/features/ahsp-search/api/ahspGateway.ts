import { env } from '@/shared/config/env';
import { fetchItemDetail, fetchSearch } from './ahspClient';
import { mockGetItem, mockSearch } from './ahspMock';
import { AhspItemDetail, AhspSearchResponse } from './schemas';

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

function activateDemoMode(): void {
  if (!demoModeActive) {
    demoModeActive = true;
    listeners.forEach((fn) => fn(true));
  }
}

export async function searchAhsp(
  query: string,
  limit?: number,
  signal?: AbortSignal
): Promise<AhspSearchResponse> {
  if (demoModeActive) {
    return mockSearch(query, limit, signal);
  }

  try {
    return await fetchSearch(query, limit, signal);
  } catch (err: unknown) {
    // If it's an intentional user cancellation, don't fallback to demo mode
    if (err instanceof DOMException && err.name === 'AbortError') {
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
  if (demoModeActive) {
    return mockGetItem(id, signal);
  }

  try {
    return await fetchItemDetail(id, signal);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    console.warn('Gagal memuat detail item dari API AHSP, beralih ke Mode demo.', err);
    activateDemoMode();
    return mockGetItem(id, signal);
  }
}
