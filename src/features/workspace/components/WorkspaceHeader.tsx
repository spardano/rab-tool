import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PanelRight, Sparkles } from 'lucide-react';
import { Chip } from '@/shared/components/ui/Chip';
import { Project } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';

export interface WorkspaceHeaderProps {
  project: Project;
  isDemoMode: boolean;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  project,
  isDemoMode,
}) => {
  const navigate = useNavigate();
  const { isSidebarOpen, toggleSidebar } = useWorkspaceUi();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Back & Project info */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/')}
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

        {/* Right: Rekomendasi Toggle */}
        <div className="flex items-center gap-3 shrink-0">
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
