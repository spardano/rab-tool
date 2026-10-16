import { useCallback, useState } from 'react';
import { getItemAhsp } from '../api/ahspGateway';
import { AhspItemDetail } from '../api/schemas';

// In-memory cache by id across component mounts
const itemDetailCache = new Map<string, AhspItemDetail>();

export function useItemDetail() {
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [, setTrigger] = useState(0);

  const fetchDetail = useCallback(async (id: string): Promise<AhspItemDetail | null> => {
    if (itemDetailCache.has(id)) {
      return itemDetailCache.get(id)!;
    }

    setLoadingIds((prev) => ({ ...prev, [id]: true }));
    setErrors((prev) => ({ ...prev, [id]: null }));

    try {
      const detail = await getItemAhsp(id);
      itemDetailCache.set(id, detail);
      setTrigger((c) => c + 1);
      return detail;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat rincian koefisien.';
      setErrors((prev) => ({ ...prev, [id]: msg }));
      return null;
    } finally {
      setLoadingIds((prev) => ({ ...prev, [id]: false }));
    }
  }, []);

  const getCachedDetail = useCallback((id: string): AhspItemDetail | undefined => {
    return itemDetailCache.get(id);
  }, []);

  return {
    fetchDetail,
    getCachedDetail,
    loadingIds,
    errors,
  };
}
