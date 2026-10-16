export interface AppEnv {
  apiBaseUrl: string;
  useMock: boolean;
}

export const env: AppEnv = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || 'http://127.0.0.1:8000',
  useMock: (import.meta.env.VITE_USE_MOCK as string | undefined)?.toLowerCase() === 'true',
};
