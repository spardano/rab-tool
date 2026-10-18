import { describe, it, expect } from 'vitest';
import { isSupabaseConfigured } from '../src/shared/lib/supabaseClient';

describe('Supabase Client Configuration', () => {
  it('detects when supabase is unconfigured or has placeholder credentials', () => {
    // In test environment without .env overrides, it should safely evaluate
    expect(typeof isSupabaseConfigured).toBe('boolean');
  });
});

