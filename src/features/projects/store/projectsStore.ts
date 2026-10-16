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
    candidate: AhspCandidate
  ) => void;
  setItemManual: (projectId: string, categoryId: string, itemId: string) => void;
  deleteItem: (projectId: string, categoryId: string, itemId: string) => void;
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
        candidate: AhspCandidate
      ) => {
        const cleaned = cleanDescription(candidate.uraian);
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
                    return {
                      ...it,
                      status: 'filled',
                      ahspId: candidate.id,
                      uraian: cleaned,
                      uraianAsli: candidate.uraian,
                      satuan: candidate.satuan,
                      manual: false,
                    };
                  }),
                };
              }),
            };
          }),
        }));
      },

      setItemManual: (projectId: string, categoryId: string, itemId: string) => {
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
                    return {
                      ...it,
                      status: 'filled',
                      manual: true,
                      ahspId: null,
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
