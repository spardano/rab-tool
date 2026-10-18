import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PanelRight, Sparkles, Save, Check, Loader2 } from 'lucide-react';
import { Chip } from '@/shared/components/ui/Chip';
import { Project } from '@/features/projects';
import { UserMenu } from '@/features/auth';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface WorkspaceHeaderProps {
  project: Project;
  isDemoMode: boolean;
  isDirty?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onBackClick?: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  project,
  isDemoMode,
  isDirty = false,
  isSaving = false,
  onSave,
  onBackClick,
}) => {
  const navigate = useNavigate();
  const { isSidebarOpen, toggleSidebar } = useWorkspaceUi();

  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Back & Project info */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Kembali ke beranda"
            title="Kembali ke daftar proyek"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {project.nama}
            </h1>
            {isDemoMode && (
              <Chip variant="badge" className="text-xs font-bold gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" />
                Mode demo
              </Chip>
            )}
          </div>
        </div>

        {/* Right: User Menu, Save Button & Rekomendasi Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <UserMenu />

          {/* Tombol Simpan Perubahan (Icon Only) */}
          <button
            type="button"
            onClick={onSave}
            disabled={!isDirty || isSaving}
            aria-label={
              isSaving
                ? 'Sedang menyimpan...'
                : isDirty
                ? 'Simpan perubahan proyek'
                : 'Semua perubahan tersimpan'
            }
            title={
              isSaving
                ? 'Sedang menyimpan...'
                : isDirty
                ? 'Simpan perubahan proyek'
                : 'Semua perubahan tersimpan'
            }
            className={`relative inline-flex items-center justify-center p-2 text-sm font-semibold rounded-md border transition-all focus:outline-none focus:ring-2 focus:ring-[#0E7490] ${
              isSaving
                ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-wait'
                : isDirty
                ? 'bg-[#0E7490] hover:bg-[#0c627a] text-white border-[#0E7490] shadow-xs cursor-pointer'
                : 'bg-white text-slate-400 border-[#E2E8F0] hover:bg-slate-50 cursor-default'
            }`}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#0E7490]" />
            ) : isDirty ? (
              <>
                <Save className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-300 ring-2 ring-[#0E7490] animate-pulse" />
              </>
            ) : (
              <Check className="w-5 h-5 text-emerald-600" />
            )}
          </button>

          {/* Sidebar Toggle */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-pressed={isSidebarOpen}
            aria-label="Toggle sidebar rekomendasi"
            title="Toggle rekomendasi"
            className={`inline-flex items-center justify-center p-2 text-sm font-semibold rounded-md border transition-all focus:outline-none focus:ring-2 focus:ring-[#0E7490] ${
              isSidebarOpen
                ? 'bg-[#0B1B2B] text-white border-[#0B1B2B]'
                : 'bg-white text-slate-800 border-[#E2E8F0] hover:bg-slate-50'
            }`}
          >
            <PanelRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
