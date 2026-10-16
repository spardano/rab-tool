/**
 * Indonesian currency and decimal number formatting helpers.
 */

export function rupiah(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return 'Rp 0';
  }
  const rounded = Math.round(value);
  const formatted = Math.abs(rounded).toLocaleString('id-ID');
  const sign = rounded < 0 ? '-' : '';
  return `${sign}Rp ${formatted}`;
}

export function decimalId(
  value: number | null | undefined,
  minDecimals = 0,
  maxDecimals = 2
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

export function parseDecimalId(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) {
    return null;
  }
  if (typeof input === 'number') {
    return isNaN(input) ? null : input;
  }

  const trimmed = input.trim();
  if (trimmed === '') {
    return null;
  }

  // Remove currency prefix if present
  let sanitized = trimmed.replace(/^rp\.?\s*/i, '').trim();

  // If both dot and comma are present (e.g. "1.234,56")
  if (sanitized.includes('.') && sanitized.includes(',')) {
    sanitized = sanitized.replace(/\./g, '').replace(',', '.');
  } else if (sanitized.includes(',')) {
    // Only comma present (e.g. "1,5" or "1234,5")
    sanitized = sanitized.replace(',', '.');
  } else if (sanitized.includes('.')) {
    // Check if dot is thousand separator (e.g. "1.234" or "1.234.567")
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      sanitized = sanitized.replace(/\./g, '');
    } else if (parts.length === 2 && parts[1].length === 3 && Number(parts[0]) > 0 && !sanitized.includes('e')) {
      // Ambiguous case like "1.234" could be 1234 or 1.234. In Indonesian context,
      // if someone types 1.5 they mean 1.5, but 1.234 is often 1234.
      // However, if the user explicitly typed a single dot with 1 or 2 decimals (1.5), treat as decimal.
      // If exactly 3 digits after dot, standard decimal or thousand. Let's allow standard JS parse:
      // If we don't know, standard float parse handles 1.234 as 1.234
    }
  }

  // Check if sanitized contains valid numeric float only (allowing optional negative sign)
  if (!/^-?\d+(\.\d+)?$/.test(sanitized)) {
    return null;
  }

  const num = parseFloat(sanitized);
  return isNaN(num) ? null : num;
}
