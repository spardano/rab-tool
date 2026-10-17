import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import {
  AhspCandidate,
  RecommendationSidebar,
  useAhspSearch,
  useItemDetail,
} from '@/features/ahsp-search';
import { useProjectsStore } from '@/features/projects';
import {
  CategoryList,
  UnifiedSidebar,
  VolumeCalculatorModal,
  WorkspaceHeader,
  WorkspaceUiProvider,
  useWorkspaceUi,
} from '@/features/workspace';

const WorkspaceContent: React.FC<{ projectId: string }> = ({ projectId }) => {
  const navigate = useNavigate();
  const project = useProjectsStore((s) => s.getProject(projectId));
  const fillItemFromAhsp = useProjectsStore((s) => s.fillItemFromAhsp);
  const setItemManual = useProjectsStore((s) => s.setItemManual);

  const {
    isSidebarOpen,
    closeSidebar,
    activeCategoryId,
    activeDraftId,
    activeQuery,
    selectedCandidateIndex,
    setSelectedCandidateIndex,
    setActiveDraft,
    selectedCategoryId,
    selectedItemId,
    clearSelectedItem,
    selectItem,
  } = useWorkspaceUi();

  // Search hook driven by active draft query
  const search = useAhspSearch();

  // Sync draft query into search hook
  useEffect(() => {
    search.setQuery(activeQuery);
  }, [activeQuery, search.setQuery]);

  // AHSP item detail hook for coefficient breakdown
  const { fetchDetail, getCachedDetail, loadingIds, errors } = useItemDetail();

  if (!project) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg border border-[#E2E8F0] shadow-sm max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900 mb-1">
            Proyek Tidak Ditemukan
          </h2>
          <p className="text-xs text-[#64748B] mb-6">
            Proyek dengan kode pengenal ini mungkin telah dihapus atau tidak pernah dibuat.
          </p>
          <Button
            variant="primary"
            onClick={() => navigate('/')}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Kembali ke Beranda
          </Button>
        </div>
      </div>
    );
  }

  const handleSelectCandidate = (candidate: AhspCandidate) => {
    if (activeCategoryId && activeDraftId) {
      fillItemFromAhsp(projectId, activeCategoryId, activeDraftId, candidate);
      const filledId = activeDraftId;
      const filledCatId = activeCategoryId;
      setActiveDraft(null, null, '');
      // Select the newly filled item to show its details in the sidebar
      selectItem(filledCatId, filledId);
    }
  };

  const handleManualSelect = () => {
    if (activeCategoryId && activeDraftId) {
      setItemManual(projectId, activeCategoryId, activeDraftId);
      const manualId = activeDraftId;
      const manualCatId = activeCategoryId;
      setActiveDraft(null, null, '');
      selectItem(manualCatId, manualId);
    }
  };

  // Find active selected item for volume calculator modal
  const selectedCategory = selectedCategoryId
    ? project.categories.find((c) => c.id === selectedCategoryId)
    : undefined;
  const selectedItem = selectedCategory && selectedItemId
    ? selectedCategory.items.find((it) => it.id === selectedItemId)
    : undefined;

  return (
    <div className="h-screen max-h-screen flex flex-col bg-[#F1F5F9] overflow-hidden">
      <WorkspaceHeader project={project} isDemoMode={search.isMock} />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Workspace Body */}
        <main
          className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 h-full"
          onClick={(e) => {
            // Deselect item if clicking on the main background area directly
            if (e.target === e.currentTarget && selectedItemId) {
              clearSelectedItem();
            }
          }}
        >
          <div className="max-w-5xl mx-auto">
            <CategoryList
              project={project}
              searchCandidates={search.data?.hasil || []}
              onSelectCandidate={handleSelectCandidate}
              onFetchDetail={fetchDetail}
              getCachedDetail={getCachedDetail}
              isLoadingDetail={Boolean(loadingIds[activeDraftId || selectedItemId || ''])}
              detailError={errors[activeDraftId || selectedItemId || '']}
            />
          </div>
        </main>

        {/* Flexible Multi-Mode Sidebar */}
        <UnifiedSidebar
          project={project}
          searchQuery={activeQuery}
          searchStatus={search.status}
          searchData={search.data}
          onSearchRetry={search.retry}
          onSelectCandidate={handleSelectCandidate}
          onManualSelect={handleManualSelect}
          selectedCandidateIndex={selectedCandidateIndex}
          setSelectedCandidateIndex={setSelectedCandidateIndex}
          onFetchDetail={fetchDetail}
          getCachedDetail={getCachedDetail}
          isLoadingDetail={Boolean(loadingIds[selectedItemId || ''])}
        />
      </div>

      {/* Volume Calculator Modal Dialog */}
      {selectedCategory && selectedItem && (
        <VolumeCalculatorModal
          projectId={project.id}
          categoryId={selectedCategory.id}
          item={selectedItem}
        />
      )}
    </div>
  );
};

export const WorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <WorkspaceUiProvider>
      <WorkspaceContent projectId={id || ''} />
    </WorkspaceUiProvider>
  );
};
