/**
 * Cleans AHSP item descriptions by removing standard leading verbs and the first unit quantifier.
 * Leaves items without leading verbs unchanged.
 */

const LEADING_VERBS = [
  'Pembuatan dan Pemasangan',
  'Pemasangan dan Pembuatan',
  'Pemasangan',
  'Pembuatan',
];

const UNIT_PATTERN =
  /\b1\s*(?:m2|m3|m'|kg|buah|bh|unit|set|titik|liter|ton|lembar|batang|paket|ls|m)(?![a-zA-Z0-9'²³])\s*/i;

export function cleanDescription(rawText: string): string {
  if (!rawText) return '';

  const normalized = rawText.replace(/\s+/g, ' ').trim();

  // Find matching leading verb (case-insensitive)
  let matchedVerb: string | null = null;
  for (const verb of LEADING_VERBS) {
    const regex = new RegExp(`^${verb}\\b`, 'i');
    if (regex.test(normalized)) {
      matchedVerb = verb;
      break;
    }
  }

  // If no leading verb matches, leave the text unchanged
  if (!matchedVerb) {
    return normalized;
  }

  // Remove the leading verb
  const withoutVerb = normalized.replace(new RegExp(`^${matchedVerb}\\s*`, 'i'), '');

  // Remove ONLY THE FIRST "1 <unit>" token
  const cleaned = withoutVerb.replace(UNIT_PATTERN, '');

  return cleaned.replace(/\s+/g, ' ').trim();
}
