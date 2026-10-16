import { describe, it, expect } from 'vitest';
import { mockSearch, mockGetItem } from '../src/features/ahsp-search/api/ahspMock';

describe('ahspMock', () => {
  it('"plesteran 1:3" ranks 3.7.3 first', async () => {
    const res = await mockSearch('plesteran 1:3');
    expect(res.ada_hasil_yakin).toBe(true);
    expect(res.hasil.length).toBeGreaterThan(0);
    expect(res.hasil[0].id).toBe('3.7.3');
  });

  it('gibberish gives ada_hasil_yakin=false', async () => {
    const res = await mockSearch('zqwxjvk999_gibberish');
    expect(res.ada_hasil_yakin).toBe(false);
  });

  it('retrieves mock item detail for 3.7.3 with components', async () => {
    const detail = await mockGetItem('3.7.3');
    expect(detail.id).toBe('3.7.3');
    expect(detail.komponen.length).toBeGreaterThan(0);
    const worker = detail.komponen.find((k) => k.kode_komponen === 'L.01');
    expect(worker).toBeDefined();
    expect(worker?.nama_komponen).toBe('Pekerja');
  });
});
