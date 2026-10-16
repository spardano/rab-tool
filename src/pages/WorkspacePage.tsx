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
      setActiveDraft(null, null, '');
      closeSidebar();
    }
  };

  const handleManualSelect = () => {
    if (activeCategoryId && activeDraftId) {
      setItemManual(projectId, activeCategoryId, activeDraftId);
      setActiveDraft(null, null, '');
      closeSidebar();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9]">
      <WorkspaceHeader project={project} isDemoMode={search.isMock} />

      <div className="flex-1 flex overflow-hidden">
        {/* Main Workspace Body */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-5xl mx-auto">
            <CategoryList
              project={project}
              searchCandidates={search.data?.hasil || []}
              onSelectCandidate={handleSelectCandidate}
              onFetchDetail={fetchDetail}
              getCachedDetail={getCachedDetail}
              isLoadingDetail={Boolean(loadingIds[activeDraftId || ''])}
              detailError={errors[activeDraftId || '']}
            />
          </div>
        </main>

        {/* Right Recommendation Sidebar */}
        <RecommendationSidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          query={activeQuery}
          status={search.status}
          data={search.data}
          onRetry={search.retry}
          onSelectCandidate={handleSelectCandidate}
          onManualSelect={handleManualSelect}
          selectedIndex={selectedCandidateIndex}
          setSelectedIndex={setSelectedCandidateIndex}
        />
      </div>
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
