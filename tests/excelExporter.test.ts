import { describe, it, expect } from 'vitest';
import { toRoman } from '../src/features/workspace/export/excelExporter';

describe('Excel Exporter Utilities', () => {
  it('converts numbers to Roman numerals correctly', () => {
    expect(toRoman(1)).toBe('I');
    expect(toRoman(2)).toBe('II');
    expect(toRoman(3)).toBe('III');
    expect(toRoman(4)).toBe('IV');
    expect(toRoman(5)).toBe('V');
    expect(toRoman(9)).toBe('IX');
    expect(toRoman(10)).toBe('X');
    expect(toRoman(14)).toBe('XIV');
    expect(toRoman(20)).toBe('XX');
  });
});

