import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { MIN_QUERY_LENGTH } from '@/features/ahsp-search';

export interface WorkspaceUiContextValue {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  openSidebar: () => void;
  closeSidebar: () => void;

  activeCategoryId: string | null;
  activeDraftId: string | null;
  activeQuery: string;
  setActiveDraft: (categoryId: string | null, draftId: string | null, initialQuery?: string) => void;
  updateDraftQuery: (query: string) => void;

  selectedCandidateIndex: number;
  setSelectedCandidateIndex: (index: number) => void;

  focusVolumeTrigger: number;
  triggerFocusVolume: () => void;
}

const WorkspaceUiContext = createContext<WorkspaceUiContextValue | undefined>(undefined);

export const WorkspaceUiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [focusVolumeTrigger, setFocusVolumeTrigger] = useState(0);

  // User manual close tracking
  const userClosedManuallyRef = useRef(false);
  const prevQueryLengthRef = useRef(0);

  const openSidebar = useCallback(() => {
    setIsSidebarOpen(true);
    userClosedManuallyRef.current = false;
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
    userClosedManuallyRef.current = true;
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      if (!next) {
        userClosedManuallyRef.current = true;
      } else {
        userClosedManuallyRef.current = false;
      }
      return next;
    });
  }, []);

  const setActiveDraft = useCallback(
    (categoryId: string | null, draftId: string | null, initialQuery = '') => {
      setActiveCategoryId(categoryId);
      setActiveDraftId(draftId);
      setActiveQuery(initialQuery);
      setSelectedCandidateIndex(0);
      userClosedManuallyRef.current = false;
      prevQueryLengthRef.current = initialQuery.length;

      if (initialQuery.length >= MIN_QUERY_LENGTH) {
        setIsSidebarOpen(true);
      }
    },
    []
  );

  const updateDraftQuery = useCallback((query: string) => {
    setActiveQuery(query);
    const currLen = query.trim().length;
    const prevLen = prevQueryLengthRef.current;

    // Crossing threshold: below 5 -> 5 or more
    if (prevLen < MIN_QUERY_LENGTH && currLen >= MIN_QUERY_LENGTH) {
      setIsSidebarOpen(true);
      userClosedManuallyRef.current = false;
    } else if (currLen < MIN_QUERY_LENGTH && !userClosedManuallyRef.current) {
      // Below 5, keep closed if not forced
      setIsSidebarOpen(false);
    }

    prevQueryLengthRef.current = currLen;
  }, []);

  const triggerFocusVolume = useCallback(() => {
    setFocusVolumeTrigger((prev) => prev + 1);
  }, []);

  return (
    <WorkspaceUiContext.Provider
      value={{
        isSidebarOpen,
        setIsSidebarOpen,
        toggleSidebar,
        openSidebar,
        closeSidebar,
        activeCategoryId,
        activeDraftId,
        activeQuery,
        setActiveDraft,
        updateDraftQuery,
        selectedCandidateIndex,
        setSelectedCandidateIndex,
        focusVolumeTrigger,
        triggerFocusVolume,
      }}
    >
      {children}
    </WorkspaceUiContext.Provider>
  );
};

export function useWorkspaceUi(): WorkspaceUiContextValue {
  const context = useContext(WorkspaceUiContext);
  if (!context) {
    throw new Error('useWorkspaceUi must be used within a WorkspaceUiProvider');
  }
  return context;
}
