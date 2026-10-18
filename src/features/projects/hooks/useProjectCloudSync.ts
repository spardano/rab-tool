import { useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth';
import { useProjectsStore } from '../store/projectsStore';
import { fetchUserProjects, syncProjectToSupabase } from '../services/supabaseProjectService';

export function useProjectCloudSync() {
  const { user, isConfigured } = useAuth();
  const projects = useProjectsStore((s) => s.projects);
  const isInitialSyncDone = useRef(false);
  const prevUserId = useRef<string | null>(null);

  // 0. Listen for explicit app logout events
  useEffect(() => {
    const handleLogout = () => {
      useProjectsStore.setState({ projects: [] });
      useProjectsStore.persist?.clearStorage?.();
      try {
        localStorage.removeItem('rab-builder:v1');
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        // ignore
      }
    };

    window.addEventListener('app:logout', handleLogout);
    return () => window.removeEventListener('app:logout', handleLogout);
  }, []);

  // 1. Initial Pull: when user logs in, fetch projects from Supabase
  useEffect(() => {
    if (!isConfigured || !user?.id) {
      if (prevUserId.current !== null) {
        // User logged out: clear state and storage
        useProjectsStore.setState({ projects: [] });
        useProjectsStore.persist?.clearStorage?.();
        try {
          localStorage.removeItem('rab-builder:v1');
          localStorage.clear();
          sessionStorage.clear();
        } catch {
          // ignore
        }
      }
      isInitialSyncDone.current = false;
      prevUserId.current = null;
      return;
    }

    if (prevUserId.current === user.id && isInitialSyncDone.current) {
      return;
    }

    prevUserId.current = user.id;

    async function loadCloudProjects() {
      if (!user) return;
      const cloudProjects = await fetchUserProjects(user.id);

      if (cloudProjects.length > 0) {
        // Merge cloud projects into store with timestamp comparison
        const currentLocal = useProjectsStore.getState().projects;
        const cloudMap = new Map(cloudProjects.map((cp) => [cp.id, cp]));
        const localMap = new Map(currentLocal.map((lp) => [lp.id, lp]));
        const allIds = new Set([...cloudMap.keys(), ...localMap.keys()]);
        const merged: typeof currentLocal = [];

        allIds.forEach((id) => {
          const cp = cloudMap.get(id);
          const lp = localMap.get(id);

          if (cp && lp) {
            const cpTime = new Date(cp.updatedAt || 0).getTime();
            const lpTime = new Date(lp.updatedAt || 0).getTime();

            if (lpTime > cpTime) {
              // Local has newer edits: keep local and push to Supabase
              merged.push(lp);
              syncProjectToSupabase(lp, user.id);
            } else {
              // Cloud has newer or equal timestamp
              merged.push(cp);
            }
          } else if (cp) {
            merged.push(cp);
          } else if (lp) {
            merged.push(lp);
            syncProjectToSupabase(lp, user.id);
          }
        });

        useProjectsStore.setState({ projects: merged });
      } else {
        // If cloud is empty, upload any existing local projects to the new user's cloud account
        const currentLocal = useProjectsStore.getState().projects;
        currentLocal.forEach((lp) => {
          syncProjectToSupabase(lp, user.id);
        });
      }

      isInitialSyncDone.current = true;
    }

    loadCloudProjects();
  }, [user, isConfigured]);

  // 2. Debounced Push: when projects change in store, push to Supabase
  useEffect(() => {
    if (!isConfigured || !user?.id || !isInitialSyncDone.current) return;

    const timer = setTimeout(() => {
      projects.forEach((proj) => {
        syncProjectToSupabase(proj, user.id);
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [projects, user, isConfigured]);
}

