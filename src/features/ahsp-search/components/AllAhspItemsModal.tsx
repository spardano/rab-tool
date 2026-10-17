import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  Filter,
  Layers,
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { AhspCandidate, ItemAhsp } from '../api/schemas';
import { useAhspItems } from '../hooks/useAhspItems';

export const AHSP_DIVISI_LIST = [
  'PERSIAPAN LAPANGAN/SITE WORK',
  'PEKERJAAN STRUKTUR',
  'PEKERJAAN ARSITEKTUR',
  'PEKERJAAN PLAMBING',
  'PEKERJAAN MEKANIKAL DAN ELEKTRIKAL',
  'PEKERJAAN LANSEKAP',
  'JALAN PADA PERMUKIMAN',
  'SALURAN BUIS BETON',
  'SALURAN U-DITCH',
  'SALURAN BOX CULVERT',
  'PEKERJAAN JARINGAN PIPA DI LUAR GEDUNG',
  'SISTEM STRUKTUR RISHA',
];

export interface AllAhspItemsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCandidate: (candidate: AhspCandidate) => void;
  initialQuery?: string;
}

export const AllAhspItemsModal: React.FC<AllAhspItemsModalProps> = ({
  isOpen,
  onClose,
  onSelectCandidate,
  initialQuery = '',
}) => {
  const {
    filteredItems,
    total,
    page,
    pageSize,
    totalPages,
    kategori,
    divisi,
    searchFilter,
    isLoading,
    error,
    setPage,
    setPageSize,
    setKategori,
    setDivisi,
    setSearchFilter,
    resetFilters,
  } = useAhspItems({
    initialPage: 1,
    initialPageSize: 20,
    autoFetch: isOpen,
  });

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChooseItem = (item: ItemAhsp) => {
    setSelectedRowId(item.id);
    const candidate: AhspCandidate = {
      id: item.id,
      uraian: item.uraian,
      satuan: item.satuan,
      divisi: item.divisi,
      kategori: item.kategori,
      subkategori: item.subkategori,
      tipe: item.tipe,
      skor: 1.0,
    };
    onSelectCandidate(candidate);
    onClose();
  };

  const startRecord = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, total);
  const isFiltered = Boolean(kategori || divisi || searchFilter.trim());

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-ahsp-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col w-full max-w-6xl max-h-[88vh] my-auto overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl border border-teal-200/80">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="all-ahsp-modal-title"
                  className="text-lg font-bold text-slate-900 tracking-tight"
                >
                  Katalog Lengkap AHSP Cipta Karya
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                  {total.toLocaleString('id-ID')} Total Item
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Berdasarkan SE Dirjen Bina Konstruksi No. 182/SE/Dk/2025 Lampiran VI
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
            aria-label="Tutup katalog AHSP"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Filters */}
        <div className="p-4 border-b border-slate-200 bg-white shrink-0 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Cari nama pekerjaan atau kode AHSP..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50/70 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-slate-800 placeholder:text-slate-400"
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Divisi Dropdown */}
            <div className="md:col-span-4">
              <select
                value={divisi || ''}
                onChange={(e) => setDivisi(e.target.value || null)}
                className="w-full px-3 py-2 text-xs bg-slate-50/70 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-700 truncate"
              >
                <option value="">Semua Divisi Pekerjaan</option>
                {AHSP_DIVISI_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Page Size & Reset Filter */}
            <div className="md:col-span-3 flex items-center justify-end gap-2">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-2.5 py-2 text-xs bg-slate-50/70 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-700"
                aria-label="Jumlah item per halaman"
              >
                <option value={20}>20 / hal</option>
                <option value={50}>50 / hal</option>
                <option value={100}>100 / hal</option>
              </select>

              {isFiltered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  icon={<RotateCcw className="w-3.5 h-3.5" />}
                  className="text-xs h-8.5 px-2.5 text-slate-600 hover:text-slate-900 border-slate-300"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Content Table Area */}
        <div className="flex-1 overflow-y-auto relative">
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Memuat katalog item AHSP...
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Mengambil data resmi dari Kementerian PUPR
              </p>
            </div>
          ) : error ? (
            <div className="py-20 text-center px-4">
              <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <X className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                Gagal memuat katalog
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">{error}</p>
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Coba Muat Ulang
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-20 text-center px-4">
              <Layers className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-slate-800">
                Tidak ada item yang cocok
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Coba ubah kata kunci pencarian atau bersihkan filter divisi untuk melihat item lainnya.
              </p>
              {isFiltered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="mt-4 text-xs"
                >
                  Reset Filter
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-100/95 backdrop-blur-xs text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200 z-10">
                  <tr>
                    <th className="py-2.5 px-4 w-28">Kode AHSP</th>
                    <th className="py-2.5 px-4 min-w-[300px]">Uraian Pekerjaan</th>
                    <th className="py-2.5 px-4 w-56 hidden md:table-cell">Divisi & Kategori</th>
                    <th className="py-2.5 px-4 w-20 text-center">Satuan</th>
                    <th className="py-2.5 px-4 w-28 text-center hidden sm:table-cell">Komponen</th>
                    <th className="py-2.5 px-4 w-24 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-teal-50/40 transition-colors group"
                    >
                      {/* Kode AHSP */}
                      <td className="py-3 px-4 font-mono font-medium text-slate-700 whitespace-nowrap">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200/80">
                          {item.id}
                        </span>
                      </td>

                      {/* Uraian Pekerjaan */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 group-hover:text-teal-900 leading-snug">
                          {item.uraian}
                        </div>
                        {item.subkategori && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.subkategori}
                          </div>
                        )}
                        {item.ref_permen && (
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-md italic">
                            {item.ref_permen}
                          </div>
                        )}
                      </td>

                      {/* Divisi & Kategori */}
                      <td className="py-3 px-4 hidden md:table-cell">
                        <div className="text-[11px] font-medium text-slate-700 truncate max-w-[220px]">
                          {item.kategori || item.divisi}
                        </div>
                        {item.kategori && item.divisi && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[220px]">
                            {item.divisi}
                          </div>
                        )}
                      </td>

                      {/* Satuan */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] font-semibold border border-slate-200/70">
                          {item.satuan}
                        </span>
                      </td>

                      {/* Jumlah Komponen */}
                      <td className="py-3 px-4 text-center hidden sm:table-cell whitespace-nowrap">
                        {typeof item.jumlah_komponen === 'number' ? (
                          <span className="text-[11px] text-slate-600 bg-slate-100/80 px-2 py-0.5 rounded-full border border-slate-200">
                            {item.jumlah_komponen} Komponen
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">-</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleChooseItem(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 active:scale-95 transition-all shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Pilih
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer with Pagination */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 text-xs text-slate-600">
          <div>
            Menampilkan <span className="font-semibold text-slate-800">{startRecord}</span>
            {' - '}
            <span className="font-semibold text-slate-800">{endRecord}</span> dari{' '}
            <span className="font-semibold text-slate-800">
              {total.toLocaleString('id-ID')}
            </span>{' '}
            item
            {searchFilter.trim() && (
              <span className="ml-1 text-slate-500">
                (filter: {filteredItems.length} di halaman ini)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || isLoading}
              icon={<ChevronLeft className="w-4 h-4" />}
              className="h-8 px-2.5 text-xs border-slate-300"
            >
              Sebelumnya
            </Button>

            <span className="text-xs text-slate-700 px-2 font-medium">
              Hal. {page} dari {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages || isLoading}
              className="h-8 px-2.5 text-xs border-slate-300"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') {
    return modalContent;
  }

  return createPortal(modalContent, document.body);
};


