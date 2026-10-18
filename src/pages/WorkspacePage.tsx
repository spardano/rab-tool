import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { useAuth } from '@/features/auth';
import {
  AhspCandidate,
  RecommendationSidebar,
  useAhspSearch,
  useItemDetail,
} from '@/features/ahsp-search';
import {
  Project,
  useProjectsStore,
  syncProjectToSupabase,
} from '@/features/projects';
import {
  CategoryList,
  UnifiedSidebar,
  VolumeCalculatorModal,
  AhspNamingModal,
  ExitWorkspaceModal,
  WorkspaceHeader,
  WorkspaceUiProvider,
  useWorkspaceUi,
} from '@/features/workspace';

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

const WorkspaceContent: React.FC<{ projectId: string }> = ({ projectId }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const project = useProjectsStore((s) => s.getProject(projectId));
  const fillItemFromAhsp = useProjectsStore((s) => s.fillItemFromAhsp);
  const touchProject = useProjectsStore((s) => s.touchProject);
  const replaceProject = useProjectsStore((s) => s.replaceProject);

  const [savedSnapshot, setSavedSnapshot] = useState<string>(() => computeProjectSnapshot(project));
  const initialProjectRef = useRef<Project | null>(project ? JSON.parse(JSON.stringify(project)) : null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  // Sync initial snapshot if project becomes available
  useEffect(() => {
    if (project && !initialProjectRef.current) {
      initialProjectRef.current = JSON.parse(JSON.stringify(project));
      setSavedSnapshot(computeProjectSnapshot(project));
    }
  }, [project]);

  const currentSnapshot = computeProjectSnapshot(project);
  const isDirty = Boolean(project && savedSnapshot && currentSnapshot !== savedSnapshot);

  // Guard browser window / tab unload when dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleSave = async (): Promise<boolean> => {
    if (!project) return false;
    setIsSaving(true);
    try {
      touchProject(project.id);
      const updated = useProjectsStore.getState().getProject(project.id);
      if (user?.id && updated) {
        await syncProjectToSupabase(updated, user.id);
      }
      if (updated) {
        initialProjectRef.current = JSON.parse(JSON.stringify(updated));
        setSavedSnapshot(computeProjectSnapshot(updated));
      }
      return true;
    } catch (err) {
      console.error('Gagal menyimpan proyek:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleBackClick = () => {
    if (isDirty) {
      setIsExitModalOpen(true);
    } else {
      navigate('/');
    }
  };

  const handleSaveAndExit = async () => {
    await handleSave();
    setIsExitModalOpen(false);
    navigate('/');
  };

  const handleDiscardAndExit = () => {
    if (initialProjectRef.current) {
      replaceProject(initialProjectRef.current);
    }
    setIsExitModalOpen(false);
    navigate('/');
  };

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

  // Pending candidate selection state for naming confirmation modal
  const [pendingSelection, setPendingSelection] = useState<{
    categoryId: string;
    itemId: string;
    candidate: AhspCandidate;
    typedUraian: string;
  } | null>(null);

  const handleSelectCandidate = (candidate: AhspCandidate) => {
    if (activeCategoryId && activeDraftId) {
      const cat = project.categories.find((c) => c.id === activeCategoryId);
      const draftItem = cat?.items.find((it) => it.id === activeDraftId);
      const currentTyped = (draftItem?.uraian || activeQuery || '').trim();

      // Show naming modal only if user typed something and it differs from candidate's name
      if (
        currentTyped.length > 0 &&
        currentTyped.toLowerCase() !== candidate.uraian.trim().toLowerCase()
      ) {
        setPendingSelection({
          categoryId: activeCategoryId,
          itemId: activeDraftId,
          candidate,
          typedUraian: currentTyped,
        });
        return;
      }

      // If identical or empty, fill directly with candidate name
      fillItemFromAhsp(projectId, activeCategoryId, activeDraftId, candidate);
      const filledId = activeDraftId;
      const filledCatId = activeCategoryId;
      setActiveDraft(null, null, '');
      selectItem(filledCatId, filledId);
    }
  };

  const handleChooseName = (chosenName: string) => {
    if (!pendingSelection) return;
    const { categoryId, itemId, candidate } = pendingSelection;
    fillItemFromAhsp(projectId, categoryId, itemId, candidate, chosenName);
    setActiveDraft(null, null, '');
    selectItem(categoryId, itemId);
    setPendingSelection(null);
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
      <WorkspaceHeader
        project={project}
        isDemoMode={search.isMock}
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={handleSave}
        onBackClick={handleBackClick}
      />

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

      {/* AHSP Naming Confirmation Modal */}
      <AhspNamingModal
        isOpen={pendingSelection !== null}
        typedUraian={pendingSelection?.typedUraian || ''}
        candidate={pendingSelection?.candidate || null}
        onChooseName={handleChooseName}
        onClose={() => setPendingSelection(null)}
      />

      {/* Exit Workspace Confirmation Modal */}
      <ExitWorkspaceModal
        isOpen={isExitModalOpen}
        isSaving={isSaving}
        onSaveAndExit={handleSaveAndExit}
        onDiscardAndExit={handleDiscardAndExit}
        onClose={() => setIsExitModalOpen(false)}
      />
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
