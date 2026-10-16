import { describe, it, expect } from 'vitest';
import { cleanDescription } from '../src/features/ahsp-search/lib/cleanDescription';

describe('cleanDescription', () => {
  it('removes "Pemasangan 1 m2 "', () => {
    const input = 'Pemasangan 1 m2 Plesteran 1SP : 3PP Tebal 15mm';
    expect(cleanDescription(input)).toBe('Plesteran 1SP : 3PP Tebal 15mm');
  });

  it('keeps "s.d. 1 m" later in the text', () => {
    const input = 'Pemasangan 1 m2 Plesteran dinding s.d. 1 m';
    expect(cleanDescription(input)).toBe('Plesteran dinding s.d. 1 m');
  });

  it('handles "Pembuatan dan Pemasangan 1 m\'"', () => {
    const input = "Pembuatan dan Pemasangan 1 m' Kusen Pintu Kayu";
    expect(cleanDescription(input)).toBe('Kusen Pintu Kayu');
  });

  it('leaves text without a leading verb unchanged', () => {
    const input = 'Urugan tanah kembali s.d. 1 m';
    expect(cleanDescription(input)).toBe('Urugan tanah kembali s.d. 1 m');
  });
});
