import { describe, it, expect } from 'vitest';
import { decimalId, parseDecimalId, rupiah } from '../src/shared/lib/format';

describe('format helpers', () => {
  it('formats rupiah correctly: rupiah(1234567) = "Rp 1.234.567"', () => {
    // Replace non-breaking spaces if any from locale
    const result = rupiah(1234567).replace(/\u00A0/g, ' ');
    expect(result).toBe('Rp 1.234.567');
  });

  it('parses comma decimal correctly: parseDecimalId("1,5") = 1.5', () => {
    expect(parseDecimalId('1,5')).toBe(1.5);
  });

  it('returns null for invalid inputs', () => {
    expect(parseDecimalId('abc')).toBeNull();
    expect(parseDecimalId('')).toBeNull();
    expect(parseDecimalId('   ')).toBeNull();
    expect(parseDecimalId('12.34.56,78,9')).toBeNull();
    expect(parseDecimalId(null)).toBeNull();
    expect(parseDecimalId(undefined)).toBeNull();
  });

  it('formats decimalId correctly', () => {
    expect(decimalId(0.71, 2, 2)).toBe('0,71');
  });
});
