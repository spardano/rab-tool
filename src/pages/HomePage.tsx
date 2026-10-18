import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, HardHat } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { EmptyProjects, ProjectCard, useProjectsStore } from '@/features/projects';
import { UserMenu } from '@/features/auth';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const hasProjects = projects.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9]">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0B1B2B] flex items-center justify-center text-[#F5A623]">
              <HardHat className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">RAB Builder</h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/new')}
              icon={<Plus className="w-4 h-4" />}
            >
              Proyek baru
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {hasProjects ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Daftar Proyek RAB</h2>
                <p className="text-xs text-[#64748B]">
                  Pilih proyek untuk melanjutkan pengisian rincian anggaran biaya.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-md border border-[#E2E8F0]">
                {projects.length} Proyek
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        ) : (
          <EmptyProjects />
        )}
      </main>
    </div>
  );
};
