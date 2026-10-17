import React, { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, Printer, ChevronDown, Check, Loader2 } from 'lucide-react';
import { Project } from '@/features/projects';
import { exportRabToExcel } from './excelExporter';
import { PrintRabModal } from './PrintRabModal';

export interface ExportRabActionProps {
  project: Project;
  className?: string;
}

export const ExportRabAction: React.FC<ExportRabActionProps> = ({
  project,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true);
      await exportRabToExcel(project);
      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        setIsOpen(false);
      }, 1500);
    } catch (err) {
      console.error('Failed to export excel:', err);
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleOpenPrint = () => {
    setIsOpen(false);
    setIsPrintModalOpen(true);
  };

  const hasItems = (project.categories || []).some(
    (c) => (c.items || []).some((it) => it.status !== 'draft')
  );

  return (
    <>
      <div className={`relative ${className}`} ref={menuRef}>
        {/* Main Export Trigger Button */}
        <button
          type="button"
          disabled={!hasItems || isExportingExcel}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-xs border ${
            hasItems
              ? 'bg-[#0B1B2B] hover:bg-slate-900 text-white border-slate-800 hover:border-slate-700'
              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
          }`}
          title={hasItems ? 'Pilih format ekspor RAB' : 'Tambahkan item pekerjaan terlebih dahulu'}
        >
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-teal-400" />
            <span>Ekspor RAB</span>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Popover Dropdown Menu (Opens upwards since it sits at the bottom of sidebar) */}
        {isOpen && (
          <div className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
              Pilih Format Dokumen
            </div>

            {/* Option 1: Excel (.xlsx) */}
            <button
              type="button"
              disabled={isExportingExcel}
              onClick={handleExportExcel}
              className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-teal-50/70 text-slate-800 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-emerald-100/80 text-emerald-700 rounded-md group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">
                    Unduh Excel (.xlsx)
                  </div>
                  <div className="text-[10px] text-slate-500">
                    2 sheet: Rekapitulasi &amp; Rincian RAB
                  </div>
                </div>
              </div>

              {isExportingExcel ? (
                <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
              ) : exportSuccess ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
              )}
            </button>

            {/* Option 2: Print / PDF */}
            <button
              type="button"
              onClick={handleOpenPrint}
              className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-sky-50/70 text-slate-800 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-sky-100/80 text-sky-700 rounded-md group-hover:bg-sky-600 group-hover:text-white transition-colors">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-sky-900">
                    Cetak / Simpan PDF
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Pratinjau lembar A4 &amp; tanda tangan
                  </div>
                </div>
              </div>

              <Printer className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-700" />
            </button>
          </div>
        )}
      </div>

      {/* High-Fidelity Print & PDF Modal */}
      <PrintRabModal
        project={project}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
      />
    </>
  );
};

