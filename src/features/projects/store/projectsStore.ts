import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { uid } from '@/shared/lib/id';
import { AhspCandidate, cleanDescription } from '@/features/ahsp-search';
import { Category, CreateProjectInput, Project, WorkItem } from '../types';

export interface ProjectsState {
  projects: Project[];

  // Actions
  createProject: (input: CreateProjectInput) => Project;
  deleteProject: (projectId: string) => void;
  getProject: (projectId: string) => Project | undefined;

  addCategory: (projectId: string, nama: string) => void;
  deleteCategory: (projectId: string, categoryId: string) => void;

  addDraftItem: (projectId: string, categoryId: string) => string;
  updateItem: (
    projectId: string,
    categoryId: string,
    itemId: string,
    patch: Partial<WorkItem>
  ) => void;
  fillItemFromAhsp: (
    projectId: string,
    categoryId: string,
    itemId: string,
    candidate: AhspCandidate,
    customUraian?: string
  ) => void;
  resetItemUraianToOriginal: (
    projectId: string,
    categoryId: string,
    itemId: string
  ) => void;
  deleteItem: (projectId: string, categoryId: string, itemId: string) => void;

  // Project Replacement, Touch & Clear Actions
  replaceProject: (project: Project) => void;
  touchProject: (projectId: string) => void;
  clearProjects: () => void;

  // Item Group Actions
  createItemGroup: (
    projectId: string,
    categoryId: string,
    groupName: string,
    itemIds: string[]
  ) => string;
  renameItemGroup: (
    projectId: string,
    categoryId: string,
    groupId: string,
    newName: string
  ) => void;
  deleteItemGroup: (
    projectId: string,
    categoryId: string,
    groupId: string
  ) => void;
  addItemToGroup: (
    projectId: string,
    categoryId: string,
    groupId: string
  ) => string;
  removeItemFromGroup: (
    projectId: string,
    categoryId: string,
    itemId: string
  ) => void;
  reorderItems: (
    projectId: string,
    categoryId: string,
    sourceIndex: number,
    targetIndex: number
  ) => void;
  reorderGroup: (
    projectId: string,
    categoryId: string,
    groupId: string,
    targetIndex: number
  ) => void;
}

function cleanDrafts(projects: Project[]): Project[] {
  return projects.map((p) => ({
    ...p,
    categories: (p.categories || []).map((cat) => ({
      ...cat,
      items: (cat.items || []).filter(
        (item) => !(item.status === 'draft' && (!item.uraian || item.uraian.trim() === ''))
      ),
    })),
  }));
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],

      getProject: (projectId: string) => {
        return get().projects.find((p) => p.id === projectId);
      },

      createProject: (input: CreateProjectInput) => {
        const now = new Date().toISOString();
        const newProject: Project = {
          id: uid('proj'),
          nama: input.nama.trim(),
          provinsi: input.provinsi.trim(),
          kotaKab: input.kotaKab.trim(),
          tahunAnggaran: input.tahunAnggaran,
          daftarHarga: input.daftarHarga.trim(),
          instansi: input.instansi?.trim() || undefined,
          ppnPersen: typeof input.ppnPersen === 'number' ? input.ppnPersen : 11,
          createdAt: now,
          updatedAt: now,
          categories: [],
        };

        set((state) => ({
          projects: [newProject, ...state.projects],
        }));

        return newProject;
      },

      deleteProject: (projectId: string) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== projectId),
        }));
      },

      replaceProject: (project: Project) => {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === project.id ? project : p)),
        }));
      },

      touchProject: (projectId: string) => {
        const now = new Date().toISOString();
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, updatedAt: now } : p
          ),
        }));
      },

      clearProjects: () => {
        set({ projects: [] });
      },

      addCategory: (projectId: string, nama: string) => {
        const trimmedName = nama.trim();
        if (!trimmedName) return;

        const newCategory: Category = {
          id: uid('cat'),
          nama: trimmedName,
          items: [],
        };

        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: [...p.categories, newCategory],
            };
          }),
        }));
      },

      deleteCategory: (projectId: string, categoryId: string) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.filter((c) => c.id !== categoryId),
            };
          }),
        }));
      },

      addDraftItem: (projectId: string, categoryId: string) => {
        const newItemId = uid('item');
        const draftItem: WorkItem = {
          id: newItemId,
          status: 'draft',
          ahspId: null,
          uraian: '',
          uraianAsli: '',
          satuan: '',
          volume: null,
          hargaSatuan: null,
          manual: false,
        };

        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: [...c.items, draftItem],
                };
              }),
            };
          }),
        }));

        return newItemId;
      },

      updateItem: (
        projectId: string,
        categoryId: string,
        itemId: string,
        patch: Partial<WorkItem>
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: c.items.map((it) => {
                    if (it.id !== itemId) return it;
                    return { ...it, ...patch };
                  }),
                };
              }),
            };
          }),
        }));
      },

      fillItemFromAhsp: (
        projectId: string,
        categoryId: string,
        itemId: string,
        candidate: AhspCandidate,
        customUraian?: string
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: c.items.map((it) => {
                    if (it.id !== itemId) return it;
                    const resolvedUraian = customUraian && customUraian.trim()
                      ? customUraian.trim()
                      : candidate.uraian;
                    return {
                      ...it,
                      status: 'filled',
                      ahspId: candidate.id,
                      uraian: resolvedUraian,
                      uraianAsli: candidate.uraian,
                      satuan: candidate.satuan,
                      hargaSatuan: it.hargaSatuan ?? null,
                      manual: false,
                    };
                  }),
                };
              }),
            };
          }),
        }));
      },

      resetItemUraianToOriginal: (
        projectId: string,
        categoryId: string,
        itemId: string
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: c.items.map((it) => {
                    if (it.id !== itemId) return it;
                    if (!it.uraianAsli) return it;
                    return {
                      ...it,
                      uraian: it.uraianAsli,
                    };
                  }),
                };
              }),
            };
          }),
        }));
      },

      deleteItem: (projectId: string, categoryId: string, itemId: string) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: c.items.filter((it) => it.id !== itemId),
                };
              }),
            };
          }),
        }));
      },

      createItemGroup: (
        projectId: string,
        categoryId: string,
        groupName: string,
        itemIds: string[]
      ) => {
        const newGroupId = uid('grp');
        const newGroup = {
          id: newGroupId,
          nama: groupName.trim() || 'Grup Tanpa Nama',
        };

        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;

                // Find index of first selected item
                const firstSelectedIndex = c.items.findIndex((it) =>
                  itemIds.includes(it.id)
                );
                const selected = c.items
                  .filter((it) => itemIds.includes(it.id))
                  .map((it) => ({ ...it, groupId: newGroupId }));
                const unselected = c.items.filter((it) => !itemIds.includes(it.id));

                const insertAt =
                  firstSelectedIndex !== -1
                    ? Math.min(firstSelectedIndex, unselected.length)
                    : unselected.length;

                const newItems = [
                  ...unselected.slice(0, insertAt),
                  ...selected,
                  ...unselected.slice(insertAt),
                ];

                return {
                  ...c,
                  groups: [...(c.groups || []), newGroup],
                  items: newItems,
                };
              }),
            };
          }),
        }));

        return newGroupId;
      },

      renameItemGroup: (
        projectId: string,
        categoryId: string,
        groupId: string,
        newName: string
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  groups: (c.groups || []).map((g) => {
                    if (g.id !== groupId) return g;
                    return { ...g, nama: newName.trim() || g.nama };
                  }),
                };
              }),
            };
          }),
        }));
      },

      deleteItemGroup: (
        projectId: string,
        categoryId: string,
        groupId: string
      ) => {
        // Ungroup items: remove group and unset groupId on its items
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  groups: (c.groups || []).filter((g) => g.id !== groupId),
                  items: c.items.map((it) => {
                    if (it.groupId === groupId) {
                      const { groupId: _, ...rest } = it;
                      return rest as WorkItem;
                    }
                    return it;
                  }),
                };
              }),
            };
          }),
        }));
      },

      addItemToGroup: (
        projectId: string,
        categoryId: string,
        groupId: string
      ) => {
        const newItemId = uid('item');
        const draftItem: WorkItem = {
          id: newItemId,
          status: 'draft',
          ahspId: null,
          uraian: '',
          uraianAsli: '',
          satuan: '',
          volume: null,
          hargaSatuan: null,
          manual: false,
          groupId,
        };

        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                // Insert after the last item of this group if possible
                const lastGroupItemIndex = c.items.map((it) => it.groupId).lastIndexOf(groupId);
                let newItems: WorkItem[];
                if (lastGroupItemIndex !== -1) {
                  newItems = [
                    ...c.items.slice(0, lastGroupItemIndex + 1),
                    draftItem,
                    ...c.items.slice(lastGroupItemIndex + 1),
                  ];
                } else {
                  newItems = [...c.items, draftItem];
                }

                return {
                  ...c,
                  items: newItems,
                };
              }),
            };
          }),
        }));

        return newItemId;
      },

      removeItemFromGroup: (
        projectId: string,
        categoryId: string,
        itemId: string
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                return {
                  ...c,
                  items: c.items.map((it) => {
                    if (it.id !== itemId) return it;
                    const { groupId: _, ...rest } = it;
                    return rest as WorkItem;
                  }),
                };
              }),
            };
          }),
        }));
      },

      reorderItems: (
        projectId: string,
        categoryId: string,
        sourceIndex: number,
        targetIndex: number
      ) => {
        if (sourceIndex === targetIndex) return;

        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                if (
                  sourceIndex < 0 ||
                  sourceIndex >= c.items.length ||
                  targetIndex < 0 ||
                  targetIndex >= c.items.length
                ) {
                  return c;
                }

                const items = [...c.items];
                const [movedItem] = items.splice(sourceIndex, 1);

                // Determine new groupId based on destination item
                const targetNeighbor = items[targetIndex] || items[targetIndex - 1];
                let resolvedGroupId: string | undefined = undefined;
                if (targetNeighbor?.groupId) {
                  resolvedGroupId = targetNeighbor.groupId;
                }

                const updatedMovedItem = resolvedGroupId
                  ? { ...movedItem, groupId: resolvedGroupId }
                  : { ...movedItem, groupId: undefined };

                items.splice(targetIndex, 0, updatedMovedItem);

                return {
                  ...c,
                  items,
                };
              }),
            };
          }),
        }));
      },

      reorderGroup: (
        projectId: string,
        categoryId: string,
        groupId: string,
        targetIndex: number
      ) => {
        set((state) => ({
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              updatedAt: new Date().toISOString(),
              categories: p.categories.map((c) => {
                if (c.id !== categoryId) return c;
                const groupItems = c.items.filter((it) => it.groupId === groupId);
                if (groupItems.length === 0) return c;

                const sourceFirstIndex = c.items.findIndex(
                  (it) => it.groupId === groupId
                );
                if (sourceFirstIndex === -1) return c;

                const targetItem = c.items[targetIndex];
                if (!targetItem || targetItem.groupId === groupId) return c;

                const targetGroupId = targetItem.groupId;
                const otherItems = c.items.filter((it) => it.groupId !== groupId);

                let insertIndex = 0;
                if (targetGroupId) {
                  // Find boundaries of target group in otherItems
                  const targetGroupIndices = otherItems
                    .map((it, idx) => (it.groupId === targetGroupId ? idx : -1))
                    .filter((idx) => idx !== -1);

                  if (sourceFirstIndex < targetIndex) {
                    // Moving downwards: place after target group
                    insertIndex = Math.max(...targetGroupIndices) + 1;
                  } else {
                    // Moving upwards: place before target group
                    insertIndex = Math.min(...targetGroupIndices);
                  }
                } else {
                  // Target is an ungrouped item
                  const targetOtherIndex = otherItems.findIndex(
                    (it) => it.id === targetItem.id
                  );
                  if (sourceFirstIndex < targetIndex) {
                    insertIndex = targetOtherIndex + 1;
                  } else {
                    insertIndex = targetOtherIndex;
                  }
                }

                const newItems = [...otherItems];
                newItems.splice(insertIndex, 0, ...groupItems);

                return {
                  ...c,
                  items: newItems,
                };
              }),
            };
          }),
        }));
      },
    }),
    {
      name: 'rab-builder:v1',
      merge: (persistedState: unknown, currentState: ProjectsState) => {
        const typedState = persistedState as { projects?: Project[] };
        const rawProjects = Array.isArray(typedState?.projects) ? typedState.projects : [];
        const cleaned = cleanDrafts(rawProjects);
        return {
          ...currentState,
          projects: cleaned,
        };
      },
    }
  )
);

export const clearProjectsStore = () => {
  useProjectsStore.setState({ projects: [] });
  useProjectsStore.persist?.clearStorage?.();
  try {
    localStorage.removeItem('rab-builder:v1');
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // ignore in environments without localStorage
  }
};
