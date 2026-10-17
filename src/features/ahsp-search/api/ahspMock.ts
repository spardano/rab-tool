import { CONFIDENCE_THRESHOLD, RESULT_LIMIT } from '../constants';
import { MOCK_ITEMS } from '../mockData';
import { AhspCandidate, AhspItemDetail, AhspSearchResponse } from './schemas';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9:]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

function calculateScore(query: string, candidateUraian: string, candidateId: string): number {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;

  const itemLower = candidateUraian.toLowerCase();
  const idLower = candidateId.toLowerCase();
  const itemTokens = tokenize(candidateUraian);

  let matchPoints = 0;
  const totalTokens = qTokens.length;

  for (const token of qTokens) {
    if (token.includes(':')) {
      // E.g. "1:3" or "1:2"
      const [left, right] = token.split(':');
      const ratioMatches =
        (itemLower.includes(`${left}sp`) && itemLower.includes(`${right}pp`)) ||
        itemLower.includes(token);
      if (ratioMatches) {
        matchPoints += 1.5;
        continue;
      }
    }

    if (itemTokens.includes(token) || idLower === token) {
      matchPoints += 1.0;
    } else if (itemLower.includes(token)) {
      matchPoints += 0.5;
    }
  }

  // Bonus for continuous phrase match
  const cleanQ = query.trim().toLowerCase();
  if (cleanQ.length > 3 && itemLower.includes(cleanQ)) {
    matchPoints += 0.8;
  }

  // Normalization
  const rawScore = matchPoints / (totalTokens + 0.5);
  // Cap between 0 and 0.98
  return Math.min(0.98, Math.round(rawScore * 100) / 100);
}

export async function mockSearch(
  query: string,
  limit = RESULT_LIMIT,
  signal?: AbortSignal
): Promise<AhspSearchResponse> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Simulate network micro-latency (20-50ms)
  await new Promise((resolve) => setTimeout(resolve, 30));

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const scoredCandidates: AhspCandidate[] = MOCK_ITEMS.map((entry) => {
    let score = calculateScore(query, entry.candidate.uraian, entry.candidate.id);

    // Provide baseline realistic scores matching storyboard when query is plesteran 1:3
    const qLower = query.toLowerCase();
    if (qLower.includes('plesteran') && (qLower.includes('1:3') || qLower.includes('1sp : 3pp'))) {
      if (entry.candidate.id === '3.7.3') score = 0.71;
      else if (entry.candidate.id === '3.7.10') score = 0.54;
      else if (entry.candidate.id === '3.7.2') score = 0.50;
    }

    return {
      ...entry.candidate,
      skor: score,
    };
  })
    .filter((c) => c.skor > 0)
    .sort((a, b) => b.skor - a.skor)
    .slice(0, limit);

  const bestScore = scoredCandidates[0]?.skor ?? 0;
  const ada_hasil_yakin = bestScore >= CONFIDENCE_THRESHOLD;

  return {
    query_ternormalisasi: query.trim().toLowerCase().replace(/\s+/g, ' '),
    ada_hasil_yakin,
    hasil: scoredCandidates,
  };
}

export async function mockGetItem(id: string, signal?: AbortSignal): Promise<AhspItemDetail> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  await new Promise((resolve) => setTimeout(resolve, 30));

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const decodedId = decodeURIComponent(id);
  const found = MOCK_ITEMS.find((entry) => entry.candidate.id === decodedId);

  if (!found) {
    throw new Error(`Item dengan kode ${decodedId} tidak ditemukan.`);
  }

  return found.detail;
}

export async function mockGetAhspItems(
  params?: import('./schemas').FetchAhspItemsParams,
  signal?: AbortSignal
): Promise<import('./schemas').ResponsePaginatedItems> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  await new Promise((resolve) => setTimeout(resolve, 30));

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  let items: import('./schemas').ItemAhsp[] = MOCK_ITEMS.map((entry) => ({
    id: entry.candidate.id,
    uraian: entry.candidate.uraian,
    satuan: entry.candidate.satuan,
    divisi: entry.candidate.divisi || 'BANGUNAN GEDUNG',
    kategori: entry.candidate.kategori || 'PEKERJAAN PASANGAN',
    subkategori: entry.candidate.subkategori || '',
    tipe: entry.candidate.tipe || 'standar',
    sumber: entry.detail.sumber,
    ref_permen: entry.detail.ref_permen,
    jumlah_komponen: entry.detail.komponen.length,
  }));

  if (params?.kategori) {
    items = items.filter((i) => i.kategori.toLowerCase() === params.kategori?.toLowerCase());
  }
  if (params?.divisi) {
    items = items.filter((i) => i.divisi.toLowerCase() === params.divisi?.toLowerCase());
  }

  const page = params?.page || 1;
  const pageSize = params?.page_size || 20;
  const total = items.length;
  const total_pages = Math.ceil(total / pageSize) || 1;
  const start = (page - 1) * pageSize;
  const paginated = items.slice(start, start + pageSize);

  return {
    total,
    page,
    page_size: pageSize,
    total_pages,
    items: paginated,
  };
}
