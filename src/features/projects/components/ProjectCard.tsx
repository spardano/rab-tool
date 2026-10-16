import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Building2 } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import { Chip } from '@/shared/components/ui/Chip';
import { InlineConfirm } from '@/shared/components/ui/InlineConfirm';
import { rupiah } from '@/shared/lib/format';
import { projectTotals } from '../selectors';
import { useProjectsStore } from '../store/projectsStore';
import { Project } from '../types';

export interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();
  const deleteProject = useProjectsStore((s) => s.deleteProject);

  const totals = projectTotals(project);
  const totalItemCount = project.categories.reduce(
    (acc, cat) => acc + (cat.items?.length || 0),
    0
  );

  const lastEdited = new Date(project.updatedAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Card
      padding="none"
      onClick={() => navigate(`/project/${project.id}`)}
      className="group cursor-pointer hover:border-slate-400 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0E7490] transition-colors leading-snug line-clamp-2">
            {project.nama}
          </h3>
          <InlineConfirm
            iconOnly
            ariaLabel={`Hapus proyek ${project.nama}`}
            promptText="Hapus?"
            onConfirm={() => deleteProject(project.id)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Chip variant="default" className="gap-1 font-medium">
            <MapPin className="w-3 h-3 text-slate-500" />
            {project.kotaKab}, {project.provinsi}
          </Chip>
          <Chip variant="default" className="gap-1 font-medium">
            <Calendar className="w-3 h-3 text-slate-500" />
            TA {project.tahunAnggaran}
          </Chip>
          {project.instansi && (
            <Chip variant="default" className="gap-1 font-medium text-slate-600">
              <Building2 className="w-3 h-3 text-slate-500" />
              {project.instansi}
            </Chip>
          )}
        </div>

        <div className="text-xs text-[#64748B]">
          {project.categories.length} kategori · {totalItemCount} item pekerjaan
        </div>
      </div>

      <div className="px-5 py-3 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B] block">
            Total RAB
          </span>
          <span className="text-sm font-bold text-slate-900">
            {rupiah(totals.totalRab)}
          </span>
        </div>

        <div className="text-[11px] text-[#64748B] text-right">
          <span>Diedit {lastEdited}</span>
        </div>
      </div>
    </Card>
  );
};
