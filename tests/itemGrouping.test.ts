import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectsStore } from '../src/features/projects/store/projectsStore';

describe('Item Grouping Store Actions', () => {
  beforeEach(() => {
    useProjectsStore.setState({ projects: [] });
  });

  it('creates an item group, assigns items, and renames group', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Rumah Tinggal',
      provinsi: 'Jawa Barat',
      kotaKab: 'Bandung',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Struktur');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;

    // Add 3 draft items
    const id1 = store.addDraftItem(project.id, categoryId);
    const id2 = store.addDraftItem(project.id, categoryId);
    const id3 = store.addDraftItem(project.id, categoryId);

    // Group items 1 and 2 into "Pekerjaan Kolom"
    const groupId = store.createItemGroup(project.id, categoryId, 'Pekerjaan Kolom', [id1, id2]);
    expect(groupId).toBeDefined();

    let updatedProject = useProjectsStore.getState().getProject(project.id)!;
    let cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    expect(cat.groups?.length).toBe(1);
    expect(cat.groups?.[0].nama).toBe('Pekerjaan Kolom');

    const item1 = cat.items.find((it) => it.id === id1);
    const item2 = cat.items.find((it) => it.id === id2);
    const item3 = cat.items.find((it) => it.id === id3);
    expect(item1?.groupId).toBe(groupId);
    expect(item2?.groupId).toBe(groupId);
    expect(item3?.groupId).toBeUndefined();

    // Rename group
    store.renameItemGroup(project.id, categoryId, groupId, 'Pekerjaan Kolom Lantai 1');
    updatedProject = useProjectsStore.getState().getProject(project.id)!;
    cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    expect(cat.groups?.[0].nama).toBe('Pekerjaan Kolom Lantai 1');
  });

  it('adds an item to group and removes an item from group', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Kantor',
      provinsi: 'DKI Jakarta',
      kotaKab: 'Jakarta Selatan',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Struktur');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;
    const id1 = store.addDraftItem(project.id, categoryId);
    const groupId = store.createItemGroup(project.id, categoryId, 'Pondasi', [id1]);

    // Add item directly to group
    const newId = store.addItemToGroup(project.id, categoryId, groupId);
    let updatedProject = useProjectsStore.getState().getProject(project.id)!;
    let cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    const newItem = cat.items.find((it) => it.id === newId);
    expect(newItem?.groupId).toBe(groupId);

    // Remove item from group
    store.removeItemFromGroup(project.id, categoryId, id1);
    updatedProject = useProjectsStore.getState().getProject(project.id)!;
    cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    const item1 = cat.items.find((it) => it.id === id1);
    expect(item1?.groupId).toBeUndefined();
  });

  it('deletes group by ungrouping items (keeps the items)', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Gudang',
      provinsi: 'Banten',
      kotaKab: 'Tangerang',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Struktur');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;
    const id1 = store.addDraftItem(project.id, categoryId);
    const id2 = store.addDraftItem(project.id, categoryId);
    const groupId = store.createItemGroup(project.id, categoryId, 'Atap', [id1, id2]);

    // Delete group (Ungroup)
    store.deleteItemGroup(project.id, categoryId, groupId);

    const updatedProject = useProjectsStore.getState().getProject(project.id)!;
    const cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    expect(cat.groups?.length).toBe(0);
    expect(cat.items.length).toBe(2);
    expect(cat.items[0].groupId).toBeUndefined();
    expect(cat.items[1].groupId).toBeUndefined();
  });

  it('consolidates selected items at the position of the first selected item', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Ruko',
      provinsi: 'Jawa Timur',
      kotaKab: 'Surabaya',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Struktur');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;

    const id0 = store.addDraftItem(project.id, categoryId); // index 0 (not selected)
    const id1 = store.addDraftItem(project.id, categoryId); // index 1 (selected)
    const id2 = store.addDraftItem(project.id, categoryId); // index 2 (not selected)
    const id3 = store.addDraftItem(project.id, categoryId); // index 3 (selected)

    // Group items id1 and id3: should sit at index 1 and 2
    const groupId = store.createItemGroup(project.id, categoryId, 'Kolom', [id1, id3]);

    const updatedProject = useProjectsStore.getState().getProject(project.id)!;
    const cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    const itemIds = cat.items.map((it) => it.id);

    expect(itemIds[0]).toBe(id0);
    expect(itemIds[1]).toBe(id1);
    expect(itemIds[2]).toBe(id3);
    expect(itemIds[3]).toBe(id2);
  });

  it('reorders items and adopts target group context', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Villa',
      provinsi: 'Bali',
      kotaKab: 'Badung',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Struktur');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;

    const id0 = store.addDraftItem(project.id, categoryId);
    const id1 = store.addDraftItem(project.id, categoryId);
    const id2 = store.addDraftItem(project.id, categoryId);

    // Group item 0 and 1
    const groupId = store.createItemGroup(project.id, categoryId, 'Sloof', [id0, id1]);

    // Move item id2 (index 2) into index 1 (inside group)
    store.reorderItems(project.id, categoryId, 2, 1);

    const updatedProject = useProjectsStore.getState().getProject(project.id)!;
    const cat = updatedProject.categories.find((c) => c.id === categoryId)!;
    const item2 = cat.items.find((it) => it.id === id2);
    expect(item2?.groupId).toBe(groupId);
    expect(cat.items[1].id).toBe(id2);
  });

  it('reorders entire group cleanly without breaking internal order or other groups', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Jembatan',
      provinsi: 'Jawa Tengah',
      kotaKab: 'Semarang',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Utama');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;

    const it0 = store.addDraftItem(project.id, categoryId); // Ungrouped item
    const it1 = store.addDraftItem(project.id, categoryId); // Group 1 item A
    const it2 = store.addDraftItem(project.id, categoryId); // Group 1 item B
    const it3 = store.addDraftItem(project.id, categoryId); // Ungrouped item
    const it4 = store.addDraftItem(project.id, categoryId); // Group 2 item A
    const it5 = store.addDraftItem(project.id, categoryId); // Group 2 item B

    const g1 = store.createItemGroup(project.id, categoryId, 'Grup 1', [it1, it2]);
    const g2 = store.createItemGroup(project.id, categoryId, 'Grup 2', [it4, it5]);

    // Initial order: [it0, (it1, it2), it3, (it4, it5)]
    // Now move entire Group 1 down past it3 (targeting index 3)
    store.reorderGroup(project.id, categoryId, g1, 3);

    let cat = useProjectsStore.getState().getProject(project.id)!.categories[0];
    let itemIds = cat.items.map((i) => i.id);
    // Expected: [it0, it3, it1, it2, it4, it5]
    expect(itemIds).toEqual([it0, it3, it1, it2, it4, it5]);

    // Now move entire Group 2 up before Group 1 (targeting it1 at index 2)
    store.reorderGroup(project.id, categoryId, g2, 2);

    cat = useProjectsStore.getState().getProject(project.id)!.categories[0];
    itemIds = cat.items.map((i) => i.id);
    // Expected: [it0, it3, it4, it5, it1, it2]
    expect(itemIds).toEqual([it0, it3, it4, it5, it1, it2]);
  });

  it('preserves original AHSP uraian and allows custom naming & reset', () => {
    const store = useProjectsStore.getState();
    const project = store.createProject({
      nama: 'Proyek Uji Penamaan',
      provinsi: 'DKI Jakarta',
      kotaKab: 'Jakarta Pusat',
      tahunAnggaran: 2026,
      daftarHarga: 'Umum',
    });

    store.addCategory(project.id, 'Pekerjaan Tanah');
    const categoryId = useProjectsStore.getState().getProject(project.id)!.categories[0].id;
    const itemId = store.addDraftItem(project.id, categoryId);

    const mockCandidate = {
      id: 'A.2.3.1.1',
      uraian: 'Penggalian 1 m3 Tanah Biasa Sedalam 1 m',
      satuan: 'm3',
      divisi: 'Divisi 2',
      kategori: 'Tanah',
      subkategori: 'Galian',
      tipe: 'standar',
      skor: 0.95,
    };

    // Fill with custom user-typed name
    store.fillItemFromAhsp(
      project.id,
      categoryId,
      itemId,
      mockCandidate,
      'Galian Tanah Pondasi Manual'
    );

    let cat = useProjectsStore.getState().getProject(project.id)!.categories[0];
    let it = cat.items.find((i) => i.id === itemId)!;

    expect(it.uraian).toBe('Galian Tanah Pondasi Manual');
    expect(it.uraianAsli).toBe('Penggalian 1 m3 Tanah Biasa Sedalam 1 m');
    expect(it.ahspId).toBe('A.2.3.1.1');

    // Reset back to original
    store.resetItemUraianToOriginal(project.id, categoryId, itemId);
    cat = useProjectsStore.getState().getProject(project.id)!.categories[0];
    it = cat.items.find((i) => i.id === itemId)!;

    expect(it.uraian).toBe('Penggalian 1 m3 Tanah Biasa Sedalam 1 m');
    expect(it.uraianAsli).toBe('Penggalian 1 m3 Tanah Biasa Sedalam 1 m');
  });
});

