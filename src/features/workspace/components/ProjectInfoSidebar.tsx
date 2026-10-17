import React from 'react';
import { X, Building2, MapPin, Calendar, FileText, CheckCircle2, AlertTriangle, Layers, TrendingUp } from 'lucide-react';
import { Chip } from '@/shared/components/ui/Chip';
import { rupiah } from '@/shared/lib/format';
import { Project, projectTotals } from '@/features/projects';
import { useWorkspaceUi } from '../hooks/useWorkspaceUi';
import { ExportRabAction } from '../export/ExportRabAction';

export interface ProjectInfoSidebarProps {
  project: Project;
  onClose: () => void;
}

export const ProjectInfoSidebar: React.FC<ProjectInfoSidebarProps> = ({
  project,
  onClose,
}) => {
  const totals = projectTotals(project);
  const categories = project.categories || [];
  
  // Compute items with volume vs missing volume
  let totalItemsCount = 0;
  let itemsWithVolume = 0;
  let itemsMissingVolume = 0;

  for (const cat of categories) {
    for (const item of cat.items || []) {
      if (item.status === 'draft') continue;
      totalItemsCount++;
      if (typeof item.volume === 'number' && item.volume > 0) {
        itemsWithVolume++;
      } else {
        itemsMissingVolume++;
      }
    }
  }

  const volumeProgressPercent = totalItemsCount > 0 ? Math.round((itemsWithVolume / totalItemsCount) * 100) : 0;

  return (
    <aside
      className="w-80 sm:w-96 md:w-96 lg:w-[400px] xl:w-[420px] bg-white border-l border-[#E2E8F0] shadow-2xl md:shadow-none flex flex-col h-full shrink-0"
      aria-label="Sidebar Informasi Proyek"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-slate-50/70 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Informasi Proyek
            </h2>
            <span className="text-[11px] text-[#64748B]">
              Ringkasan RAB &amp; Status
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors"
          aria-label="Tutup sidebar"
          title="Tutup sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Project Metadata Card */}
        <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 leading-snug">
            {project.nama}
          </h3>

          <div className="space-y-1.5 text-xs text-slate-600">
            {project.instansi && (
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{project.instansi}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{project.kotaKab}, {project.provinsi}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Tahun Anggaran {project.tahunAnggaran}</span>
            </div>

            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">Standar: {project.daftarHarga || 'Permen PUPR'}</span>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-gradient-to-br from-teal-900 to-slate-900 rounded-xl p-4 text-white shadow-xs">
          <div className="flex items-center justify-between text-teal-200 text-xs font-semibold mb-1">
            <span>Grand Total RAB</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold tracking-tight">
            {rupiah(totals.totalRab)}
          </div>

          <div className="mt-3 pt-3 border-t border-teal-800/60 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-teal-300/80 text-[11px] block">Subtotal Fisik</span>
              <span className="font-semibold">{rupiah(totals.subtotal)}</span>
            </div>
            <div>
              <span className="text-teal-300/80 text-[11px] block">PPN ({project.ppnPersen}%)</span>
              <span className="font-semibold">{rupiah(totals.ppnAmount)}</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1">
              <Layers className="w-3.5 h-3.5 text-teal-600" />
              <span>Kategori</span>
            </div>
            <div className="text-lg font-bold text-slate-900">
              {categories.length}
            </div>
            <span className="text-[11px] text-slate-400">Bagian pekerjaan</span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Total Item</span>
            </div>
            <div className="text-lg font-bold text-slate-900">
              {totalItemsCount}
            </div>
            <span className="text-[11px] text-slate-400">Item tersimpan</span>
          </div>
        </div>

        {/* Volume Completeness Progress */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Kelengkapan Volume</span>
            <span className="text-[#0E7490] font-bold">{volumeProgressPercent}%</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#0E7490] h-2 rounded-full transition-all duration-300"
              style={{ width: `${volumeProgressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1 text-teal-700">
              <CheckCircle2 className="w-3 h-3" />
              {itemsWithVolume} terisi volume
            </span>
            {itemsMissingVolume > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                <AlertTriangle className="w-3 h-3" />
                {itemsMissingVolume} belum diisi
              </span>
            )}
          </div>
        </div>

        {/* Quick Help Tip */}
        <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-xs text-amber-900 leading-relaxed">
          <p className="font-semibold mb-0.5">💡 Tips Meja Kerja:</p>
          <ul className="list-disc list-inside space-y-1 text-amber-800 text-[11px]">
            <li><strong>Klik baris item</strong> di tabel untuk melihat rincian harga satuan &amp; kalkulator volume.</li>
            <li>Ketik di baris <strong>Tambah item</strong> untuk mencari katalog standar AHSP.</li>
          </ul>
        </div>
      </div>

      {/* Footer: Ekspor RAB */}
      <div className="p-3.5 border-t border-[#E2E8F0] bg-slate-50/80 shrink-0">
        <ExportRabAction project={project} />
      </div>
    </aside>
  );
};
