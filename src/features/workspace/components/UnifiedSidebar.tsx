import React from 'react';
import {
  RecommendationSidebar,
  AhspCandidate,
  AhspSearchResponse,
  SearchStatus,
  AhspItemDetail,
} from '@/features/ahsp-search';
import { Project, WorkItem } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';
import { ItemDetailSidebar } from './ItemDetailSidebar';
import { ProjectInfoSidebar } from './ProjectInfoSidebar';

export interface UnifiedSidebarProps {
  project: Project;
  searchQuery: string;
  searchStatus: SearchStatus;
  searchData: AhspSearchResponse | null;
  onSearchRetry: () => void;
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onManualSelect: () => void;
  selectedCandidateIndex: number;
  setSelectedCandidateIndex: (index: number) => void;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
}

export const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
  project,
  searchQuery,
  searchStatus,
  searchData,
  onSearchRetry,
  onSelectCandidate,
  onManualSelect,
  selectedCandidateIndex,
  setSelectedCandidateIndex,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail,
}) => {
  const {
    isSidebarOpen,
    closeSidebar,
    sidebarMode,
    selectedCategoryId,
    selectedItemId,
  } = useWorkspaceUi();

  if (!isSidebarOpen) {
    return null;
  }

  // Find currently selected item if in detail mode
  const selectedCategory = selectedCategoryId
    ? project.categories.find((c) => c.id === selectedCategoryId)
    : undefined;

  let selectedItem: WorkItem | undefined = undefined;
  if (selectedCategory && selectedItemId) {
    selectedItem = selectedCategory.items.find((it) => it.id === selectedItemId);
  }

  const renderContent = () => {
    // 1. SEARCH MODE: Draft row active with query typed
    if (sidebarMode === 'search') {
      return (
        <RecommendationSidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          query={searchQuery}
          status={searchStatus}
          data={searchData}
          onRetry={onSearchRetry}
          onSelectCandidate={onSelectCandidate}
          onManualSelect={onManualSelect}
          selectedIndex={selectedCandidateIndex}
          setSelectedIndex={setSelectedCandidateIndex}
        />
      );
    }

    // 2. DETAIL MODE: Item row selected
    if (sidebarMode === 'detail' && selectedCategory && selectedItem) {
      return (
        <ItemDetailSidebar
          projectId={project.id}
          categoryId={selectedCategory.id}
          item={selectedItem}
          onFetchDetail={onFetchDetail}
          getCachedDetail={getCachedDetail}
          isLoadingDetail={isLoadingDetail}
        />
      );
    }

    // 3. IDLE MODE: Default project summary & statistics
    return <ProjectInfoSidebar project={project} onClose={closeSidebar} />;
  };

  return (
    <>
      {/* Mobile Backdrop Overlay (only on screen < md) */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-150"
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sticky/Pinned Full Height Container */}
      <div className="fixed inset-y-0 right-0 z-50 md:static md:z-20 h-full flex flex-col shrink-0">
        {renderContent()}
      </div>
    </>
  );
};
