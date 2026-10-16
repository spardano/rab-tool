import { useCallback, useEffect, useRef, useState } from 'react';
import { getIsDemoMode, searchAhsp, subscribeDemoMode } from '../api/ahspGateway';
import { AhspSearchResponse } from '../api/schemas';
import { DEBOUNCE_MS, MIN_QUERY_LENGTH, RESULT_LIMIT } from '../constants';
import { SearchStatus, UseAhspSearchResult } from '../types';

export function useAhspSearch(initialQuery = ''): UseAhspSearchResult {
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [data, setData] = useState<AhspSearchResponse | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isMock, setIsMock] = useState<boolean>(getIsDemoMode());

  const abortControllerRef = useRef<AbortController | null>(null);
  const latestRequestIdRef = useRef<number>(0);

  useEffect(() => {
    return subscribeDemoMode((isDemo) => {
      setIsMock(isDemo);
    });
  }, []);

  const executeSearch = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim();

    if (trimmed.length < MIN_QUERY_LENGTH) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      setStatus('idle');
      setData(null);
      setError(null);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentRequestId = ++latestRequestIdRef.current;

    setStatus('loading');
    setError(null);

    try {
      const response = await searchAhsp(trimmed, RESULT_LIMIT, controller.signal);

      // Guard against stale requests
      if (currentRequestId === latestRequestIdRef.current) {
        setData(response);
        setStatus('success');
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // Request cancelled intentionally
        return;
      }

      if (currentRequestId === latestRequestIdRef.current) {
        const errorObj = err instanceof Error ? err : new Error('Terjadi kesalahan saat mencari AHSP.');
        setError(errorObj);
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void executeSearch(query);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [query, executeSearch]);

  const retry = useCallback(() => {
    void executeSearch(query);
  }, [query, executeSearch]);

  return {
    query,
    setQuery,
    status,
    data,
    error,
    isMock,
    retry,
  };
}
