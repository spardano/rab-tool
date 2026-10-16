import { AhspCandidate, AhspComponent, AhspItemDetail, AhspSearchResponse } from './api/schemas';

export type { AhspCandidate, AhspComponent, AhspItemDetail, AhspSearchResponse };

export type SearchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface UseAhspSearchResult {
  query: string;
  setQuery: (q: string) => void;
  status: SearchStatus;
  data: AhspSearchResponse | null;
  error: Error | null;
  isMock: boolean;
  retry: () => void;
}
