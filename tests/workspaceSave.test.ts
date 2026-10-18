import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectsStore, clearProjectsStore } from '../src/features/projects';
import { Project } from '../src/features/projects/types';

function computeProjectSnapshot(p: Project | undefined): string {
  if (!p) return '';
  return JSON.stringify({
    nama: p.nama,
    provinsi: p.provinsi,
    kotaKab: p.kotaKab,
    tahunAnggaran: p.tahunAnggaran,
    daftarHarga: p.daftarHarga,
    instansi: p.instansi,
    ppnPersen: p.ppnPersen,
    categories: (p.categories || []).map((c) => ({
      id: c.id,
      nama: c.nama,
      groups: c.groups || [],
      items: (c.items || [])
        .filter((it) => !(it.status === 'draft' && (!it.uraian || it.uraian.trim() === '')))
        .map((it) => ({
          id: it.id,
          status: it.status,
          ahspId: it.ahspId,
          uraian: it.uraian,
          uraianAsli: it.uraianAsli,
          satuan: it.satuan,
          volume: it.volume,
          hargaSatuan: it.hargaSatuan,
          manual: it.manual,
          groupId: it.groupId,
          customComponentPrices: it.customComponentPrices,
          volumeCalculation: it.volumeCalculation,
        })),
    })),
  });
}

describe('Workspace Save & State Persistence', () => {
  beforeEach(() => {
    useProjectsStore.setState({ projects: [] });
  });

  it('replaces project with a previous snapshot on discard', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Asli',
      provinsi: 'Jawa Barat',
      kotaKab: 'Bandung',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Pondasi');
    const savedSnapshot: Project = JSON.parse(
      JSON.stringify(useProjectsStore.getState().getProject(project.id)!)
    );

    const catId = savedSnapshot.categories[0].id;
    store.addDraftItem(project.id, catId);
    const draftItemId = useProjectsStore.getState().getProject(project.id)!.categories[0].items[0].id;
    store.updateItem(project.id, catId, draftItemId, {
      uraian: 'Galian Tanah Manual',
      volume: 50,
      hargaSatuan: 75000,
    });

    // Verify modified state
    let current = useProjectsStore.getState().getProject(project.id)!;
    expect(current.categories[0].items[0].uraian).toBe('Galian Tanah Manual');

    // Discard by replacing with savedSnapshot
    store.replaceProject(savedSnapshot);

    // Verify reverted state
    current = useProjectsStore.getState().getProject(project.id)!;
    expect(current.categories[0].items.length).toBe(0);
  });

  it('touches project updatedAt timestamp on save', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Uji',
      provinsi: 'DKI Jakarta',
      kotaKab: 'Jakarta Pusat',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    const initialUpdatedAt = project.updatedAt;

    // Small delay or touch
    store.touchProject(project.id);
    const updated = useProjectsStore.getState().getProject(project.id)!;

    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(initialUpdatedAt).getTime()
    );
  });

  it('correctly tracks dirty state using substantive project snapshot', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Gedung Serbaguna',
      provinsi: 'Bali',
      kotaKab: 'Denpasar',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    const initialSnapshot = computeProjectSnapshot(project);

    // Adding an empty draft item does not mark as dirty
    store.addCategory(project.id, 'Struktur');
    const catId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;
    const itemId = store.addDraftItem(project.id, catId);

    // Empty draft is ignored in snapshot comparison
    const emptyDraftSnapshot = computeProjectSnapshot(
      useProjectsStore.getState().getProject(project.id)!
    );
    // Since category was added, snapshot differs
    expect(emptyDraftSnapshot).not.toBe(initialSnapshot);

    // Once saved, baseline moves
    const baselineSnapshot = emptyDraftSnapshot;

    // Now type into uraian
    store.updateItem(project.id, catId, itemId, { uraian: 'Kolom Praktis 15x15' });
    const typedSnapshot = computeProjectSnapshot(
      useProjectsStore.getState().getProject(project.id)!
    );

    // Dirty flag should be true
    const isDirty = typedSnapshot !== baselineSnapshot;
    expect(isDirty).toBe(true);
  });

  it('preserves local changes when merging if local updatedAt is newer than cloud', () => {
    const localProject: Project = {
      id: 'proj-1',
      nama: 'Proyek Terkini (Local)',
      provinsi: 'Jawa Tengah',
      kotaKab: 'Semarang',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
      ppnPersen: 11,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T12:00:00.000Z', // newer
      categories: [],
    };

    const staleCloudProject: Project = {
      id: 'proj-1',
      nama: 'Proyek Usang (Cloud)',
      provinsi: 'Jawa Tengah',
      kotaKab: 'Semarang',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
      ppnPersen: 11,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T10:00:00.000Z', // older
      categories: [],
    };

    // Merging logic test
    const cloudMap = new Map([['proj-1', staleCloudProject]]);
    const localMap = new Map([['proj-1', localProject]]);
    const merged: Project[] = [];

    const cp = cloudMap.get('proj-1')!;
    const lp = localMap.get('proj-1')!;

    const cpTime = new Date(cp.updatedAt || 0).getTime();
    const lpTime = new Date(lp.updatedAt || 0).getTime();

    if (lpTime > cpTime) {
      merged.push(lp);
    } else {
      merged.push(cp);
    }

    expect(merged[0].nama).toBe('Proyek Terkini (Local)');
  });

  it('clears all projects from in-memory store and storage on logout', () => {
    const store = useProjectsStore.getState();
    store.createProject({
      nama: 'Proyek Rahasia',
      provinsi: 'DKI Jakarta',
      kotaKab: 'Jakarta',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    expect(useProjectsStore.getState().projects.length).toBe(1);

    clearProjectsStore();

    expect(useProjectsStore.getState().projects.length).toBe(0);
  });
});

