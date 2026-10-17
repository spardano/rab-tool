import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAhspItems, isAbortError } from '../api/ahspGateway';
import { ItemAhsp, ResponsePaginatedItems } from '../api/schemas';

export interface UseAhspItemsOptions {
  initialPage?: number;
  initialPageSize?: number;
  initialKategori?: string | null;
  initialDivisi?: string | null;
  autoFetch?: boolean;
}

export interface UseAhspItemsResult {
  items: ItemAhsp[];
  filteredItems: ItemAhsp[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  kategori: string | null;
  divisi: string | null;
  searchFilter: string;
  isLoading: boolean;
  error: string | null;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setKategori: (kategori: string | null) => void;
  setDivisi: (divisi: string | null) => void;
  setSearchFilter: (query: string) => void;
  resetFilters: () => void;
  refetch: () => void;
}

export function useAhspItems({
  initialPage = 1,
  initialPageSize = 20,
  initialKategori = null,
  initialDivisi = null,
  autoFetch = true,
}: UseAhspItemsOptions = {}): UseAhspItemsResult {
  const [page, setPageState] = useState<number>(initialPage);
  const [pageSize, setPageSizeState] = useState<number>(initialPageSize);
  const [kategori, setKategoriState] = useState<string | null>(initialKategori);
  const [divisi, setDivisiState] = useState<string | null>(initialDivisi);
  const [searchFilter, setSearchFilter] = useState<string>('');

  const [data, setData] = useState<ResponsePaginatedItems | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchItems = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const response = await getAhspItems(
        {
          page,
          page_size: pageSize,
          kategori: kategori || undefined,
          divisi: divisi || undefined,
        },
        controller.signal
      );

      setData(response);
    } catch (err: unknown) {
      if (!isAbortError(err, controller.signal)) {
        setError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat katalog item AHSP.'
        );
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, [page, pageSize, kategori, divisi]);

  useEffect(() => {
    if (autoFetch) {
      fetchItems();
    }
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [autoFetch, fetchItems]);

  const setPage = useCallback((newPage: number) => {
    setPageState(Math.max(1, newPage));
  }, []);

  const setPageSize = useCallback((newSize: number) => {
    setPageSizeState(newSize);
    setPageState(1); // Reset to page 1 on page size change
  }, []);

  const setKategori = useCallback((newKategori: string | null) => {
    setKategoriState(newKategori || null);
    setPageState(1); // Reset to page 1 on filter change
  }, []);

  const setDivisi = useCallback((newDivisi: string | null) => {
    setDivisiState(newDivisi || null);
    setPageState(1); // Reset to page 1 on filter change
  }, []);

  const resetFilters = useCallback(() => {
    setKategoriState(null);
    setDivisiState(null);
    setSearchFilter('');
    setPageState(1);
  }, []);

  const items = useMemo(() => data?.items ?? [], [data?.items]);

  // Client-side text filter on current page
  const filteredItems = useMemo(() => {
    if (!searchFilter.trim()) {
      return items;
    }
    const q = searchFilter.toLowerCase().trim();
    return items.filter(
      (item) =>
        item.uraian.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.satuan.toLowerCase().includes(q) ||
        item.subkategori.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q)
    );
  }, [items, searchFilter]);

  return {
    items,
    filteredItems,
    total: data?.total ?? 0,
    page: data?.page ?? page,
    pageSize: data?.page_size ?? pageSize,
    totalPages: data?.total_pages ?? 1,
    kategori,
    divisi,
    searchFilter,
    isLoading,
    error,
    setPage,
    setPageSize,
    setKategori,
    setDivisi,
    setSearchFilter,
    resetFilters,
    refetch: fetchItems,
  };
}

