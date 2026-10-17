import React, { useState } from 'react';
import { X, Printer, FileSpreadsheet, Eye } from 'lucide-react';
import { Project, projectTotals, categoryTotal, itemTotal } from '@/features/projects';
import { rupiah, decimalId } from '@/shared/lib/format';
import { toRoman } from './excelExporter';

export interface PrintRabModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintRabModal: React.FC<PrintRabModalProps> = ({
  project,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'rekap' | 'rincian'>('all');

  if (!isOpen) return null;

  const totals = projectTotals(project);
  const categories = project.categories || [];
  const currentDateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      {/* Container Dialog */}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Bar (Hidden in Print) */}
        <div className="p-3.5 sm:px-6 bg-slate-900 text-white flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-teal-600 rounded-lg text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-tight">
                Pratinjau Cetak / Ekspor PDF RAB
              </h2>
              <p className="text-[11px] text-slate-300">
                {project.nama} · TA {project.tahunAnggaran}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Tab Buttons */}
            <div className="hidden sm:inline-flex bg-slate-800 p-0.5 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'all'
                    ? 'bg-teal-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Semua Lembar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rekap')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'rekap'
                    ? 'bg-teal-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Rekapitulasi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rincian')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'rincian'
                    ? 'bg-teal-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Rincian
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Tutup dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/80 space-y-8 print:p-0 print:bg-white print:space-y-0 print:overflow-visible">
          {/* ==================================================== */}
          {/* LEMBAR 1: REKAPITULASI RAB                          */}
          {/* ==================================================== */}
          {(activeTab === 'all' || activeTab === 'rekap') && (
            <div className="bg-white p-6 sm:p-10 shadow-sm border border-slate-200/90 rounded-xl mx-auto max-w-4xl text-slate-900 print:shadow-none print:border-none print:p-0 print:rounded-none print:max-w-none print:break-after-page print:mb-12">
              {/* Header Kop */}
              <div className="text-center mb-6 pb-4 border-b-2 border-slate-900">
                <h1 className="text-lg font-black tracking-wide uppercase">
                  REKAPITULASI RENCANA ANGGARAN BIAYA (RAB)
                </h1>
                {project.instansi && (
                  <p className="text-sm font-bold text-slate-700 uppercase mt-0.5">
                    {project.instansi}
                  </p>
                )}
              </div>

              {/* Meta Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 text-xs gap-y-1 mb-6 text-slate-800">
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Pekerjaan</span>
                  <span>: {project.nama}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Tahun Anggaran</span>
                  <span>: {project.tahunAnggaran}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Lokasi</span>
                  <span>: {project.kotaKab}, {project.provinsi}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Standar Harga</span>
                  <span>: {project.daftarHarga || 'Umum'}</span>
                </div>
              </div>

              {/* Table Rekapitulasi */}
              <table className="w-full text-xs border-collapse border border-slate-400 mb-8">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-400 text-slate-900">
                    <th className="border border-slate-400 py-2 px-3 text-center w-14 font-bold">
                      NO
                    </th>
                    <th className="border border-slate-400 py-2 px-4 text-left font-bold">
                      URAIAN PEKERJAAN
                    </th>
                    <th className="border border-slate-400 py-2 px-4 text-right w-48 font-bold">
                      JUMLAH HARGA (Rp)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, idx) => (
                    <tr key={cat.id} className="border-b border-slate-300">
                      <td className="border border-slate-300 py-2 px-3 text-center font-bold">
                        {toRoman(idx + 1)}
                      </td>
                      <td className="border border-slate-300 py-2 px-4 font-semibold uppercase">
                        {cat.nama}
                      </td>
                      <td className="border border-slate-300 py-2 px-4 text-right font-bold">
                        {rupiah(categoryTotal(cat))}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold border-t-2 border-slate-400">
                    <td colSpan={2} className="border border-slate-400 py-2 px-4 text-right">
                      JUMLAH BIAYA KONSTRUKSI FISIK (A)
                    </td>
                    <td className="border border-slate-400 py-2 px-4 text-right">
                      {rupiah(totals.subtotal)}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={2} className="border border-slate-400 py-2 px-4 text-right">
                      PAJAK PERTAMBAHAN NILAI (PPN {project.ppnPersen}%) (B)
                    </td>
                    <td className="border border-slate-400 py-2 px-4 text-right">
                      {rupiah(totals.ppnAmount)}
                    </td>
                  </tr>
                  <tr className="bg-slate-100 font-black text-sm border-t-2 border-b-4 border-slate-900">
                    <td colSpan={2} className="border border-slate-900 py-2.5 px-4 text-right">
                      TOTAL ANGGARAN BIAYA (A + B)
                    </td>
                    <td className="border border-slate-900 py-2.5 px-4 text-right">
                      {rupiah(totals.totalRab)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Approval Signature Block */}
              <div className="pt-4 text-xs">
                <div className="text-right mb-4 italic">
                  {project.kotaKab}, {currentDateStr}
                </div>
                <div className="grid grid-cols-2 gap-8 text-center">
                  <div>
                    <p className="font-bold">Disetujui Oleh:</p>
                    <p className="text-slate-600">Pejabat Pembuat Komitmen</p>
                    <div className="h-20" />
                    <p className="font-bold underline">( .................................................. )</p>
                  </div>
                  <div>
                    <p className="font-bold">Dibuat Oleh:</p>
                    <p className="text-slate-600">Konsultan Perencana / Estimator</p>
                    <div className="h-20" />
                    <p className="font-bold underline">( .................................................. )</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* LEMBAR 2: RINCIAN ANGGARAN BIAYA (RAB)              */}
          {/* ==================================================== */}
          {(activeTab === 'all' || activeTab === 'rincian') && (
            <div className="bg-white p-6 sm:p-10 shadow-sm border border-slate-200/90 rounded-xl mx-auto max-w-4xl text-slate-900 print:shadow-none print:border-none print:p-0 print:rounded-none print:max-w-none print:break-before-page">
              {/* Header Kop */}
              <div className="text-center mb-6 pb-4 border-b-2 border-slate-900">
                <h1 className="text-lg font-black tracking-wide uppercase">
                  RINCIAN RENCANA ANGGARAN BIAYA (RAB)
                </h1>
                {project.instansi && (
                  <p className="text-sm font-bold text-slate-700 uppercase mt-0.5">
                    {project.instansi}
                  </p>
                )}
              </div>

              {/* Meta Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 text-xs gap-y-1 mb-6 text-slate-800">
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Pekerjaan</span>
                  <span>: {project.nama}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Tahun Anggaran</span>
                  <span>: {project.tahunAnggaran}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Lokasi</span>
                  <span>: {project.kotaKab}, {project.provinsi}</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold w-28 shrink-0">Standar Harga</span>
                  <span>: {project.daftarHarga || 'Umum'}</span>
                </div>
              </div>

              {/* Table Rincian */}
              <table className="w-full text-xs border-collapse border border-slate-400 mb-8">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-400 text-slate-900">
                    <th className="border border-slate-400 py-2 px-2 text-center w-12 font-bold">
                      NO
                    </th>
                    <th className="border border-slate-400 py-2 px-3 text-left font-bold">
                      URAIAN PEKERJAAN
                    </th>
                    <th className="border border-slate-400 py-2 px-2 text-center w-14 font-bold">
                      SAT.
                    </th>
                    <th className="border border-slate-400 py-2 px-2 text-right w-20 font-bold">
                      VOLUME
                    </th>
                    <th className="border border-slate-400 py-2 px-3 text-right w-28 font-bold">
                      HARGA SAT. (Rp)
                    </th>
                    <th className="border border-slate-400 py-2 px-3 text-right w-32 font-bold">
                      JUMLAH (Rp)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, catIdx) => {
                    const catLetter = String.fromCharCode(65 + (catIdx % 26));
                    const catSubtotal = categoryTotal(cat);
                    const items = cat.items || [];
                    const groups = cat.groups || [];

                    const rows: React.ReactNode[] = [];

                    // Category Banner Row
                    rows.push(
                      <tr key={`cat-banner-${cat.id}`} className="bg-slate-100/90 font-bold">
                        <td className="border border-slate-300 py-1.5 px-2 text-center font-bold">
                          {catLetter}
                        </td>
                        <td colSpan={5} className="border border-slate-300 py-1.5 px-3 uppercase font-extrabold text-slate-900">
                          {cat.nama}
                        </td>
                      </tr>
                    );

                    let itemMainNumber = 0;
                    let i = 0;

                    while (i < items.length) {
                      const it = items[i];
                      if (it.status === 'draft') {
                        i++;
                        continue;
                      }

                      const groupDef = it.groupId ? groups.find((g) => g.id === it.groupId) : undefined;

                      if (!groupDef) {
                        // Regular Item
                        itemMainNumber++;
                        const total = itemTotal(it);
                        rows.push(
                          <tr key={it.id} className="border-b border-slate-200">
                            <td className="border border-slate-300 py-1.5 px-2 text-center">
                              {itemMainNumber}
                            </td>
                            <td className="border border-slate-300 py-1.5 px-3">
                              {it.uraian}
                            </td>
                            <td className="border border-slate-300 py-1.5 px-2 text-center">
                              {it.satuan.toLowerCase()}
                            </td>
                            <td className="border border-slate-300 py-1.5 px-2 text-right">
                              {it.volume !== null ? decimalId(it.volume, 0, 2) : '-'}
                            </td>
                            <td className="border border-slate-300 py-1.5 px-3 text-right">
                              {it.hargaSatuan !== null ? rupiah(it.hargaSatuan) : '-'}
                            </td>
                            <td className="border border-slate-300 py-1.5 px-3 text-right font-semibold">
                              {rupiah(total)}
                            </td>
                          </tr>
                        );
                        i++;
                      } else {
                        // Group Contiguous Block
                        itemMainNumber++;
                        const groupNumber = itemMainNumber;
                        const currentGroupId = groupDef.id;

                        // Group Header Row (Without subtotal)
                        rows.push(
                          <tr key={`gh-${currentGroupId}-${groupNumber}`} className="bg-slate-50 font-bold">
                            <td className="border border-slate-300 py-1.5 px-2 text-center">
                              {groupNumber}
                            </td>
                            <td colSpan={5} className="border border-slate-300 py-1.5 px-3 text-slate-900">
                              {groupDef.nama}
                            </td>
                          </tr>
                        );

                        // Group Items
                        let subIdx = 1;
                        while (i < items.length && items[i].groupId === currentGroupId) {
                          const subItem = items[i];
                          if (subItem.status !== 'draft') {
                            const total = itemTotal(subItem);
                            rows.push(
                              <tr key={subItem.id} className="border-b border-slate-200">
                                <td className="border border-slate-300 py-1.5 px-2 text-center">
                                  {`${groupNumber}.${subIdx}`}
                                </td>
                                <td className="border border-slate-300 py-1.5 px-3">
                                  {subItem.uraian}
                                </td>
                                <td className="border border-slate-300 py-1.5 px-2 text-center">
                                  {subItem.satuan.toLowerCase()}
                                </td>
                                <td className="border border-slate-300 py-1.5 px-2 text-right">
                                  {subItem.volume !== null ? decimalId(subItem.volume, 0, 2) : '-'}
                                </td>
                                <td className="border border-slate-300 py-1.5 px-3 text-right">
                                  {subItem.hargaSatuan !== null ? rupiah(subItem.hargaSatuan) : '-'}
                                </td>
                                <td className="border border-slate-300 py-1.5 px-3 text-right font-semibold">
                                  {rupiah(total)}
                                </td>
                              </tr>
                            );
                            subIdx++;
                          }
                          i++;
                        }
                      }
                    }

                    // Category Subtotal Row
                    rows.push(
                      <tr key={`cat-subtotal-${cat.id}`} className="bg-slate-50 font-bold border-t border-b border-slate-400">
                        <td colSpan={5} className="border border-slate-300 py-1.5 px-4 text-right">
                          SUBTOTAL {catLetter} ({cat.nama.toUpperCase()})
                        </td>
                        <td className="border border-slate-300 py-1.5 px-3 text-right font-extrabold text-slate-950">
                          {rupiah(catSubtotal)}
                        </td>
                      </tr>
                    );

                    return rows;
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-400">
                    <td colSpan={5} className="border border-slate-400 py-2 px-4 text-right">
                      TOTAL BIAYA FISIK PEKERJAAN (A)
                    </td>
                    <td className="border border-slate-400 py-2 px-3 text-right">
                      {rupiah(totals.subtotal)}
                    </td>
                  </tr>
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={5} className="border border-slate-400 py-2 px-4 text-right">
                      PPN {project.ppnPersen}% (B)
                    </td>
                    <td className="border border-slate-400 py-2 px-3 text-right">
                      {rupiah(totals.ppnAmount)}
                    </td>
                  </tr>
                  <tr className="bg-slate-200 font-black text-sm border-t-2 border-b-4 border-slate-900">
                    <td colSpan={5} className="border border-slate-900 py-2.5 px-4 text-right">
                      TOTAL RENCANA ANGGARAN BIAYA (A + B)
                    </td>
                    <td className="border border-slate-900 py-2.5 px-3 text-right">
                      {rupiah(totals.totalRab)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Approval Signature Block */}
              <div className="pt-4 text-xs">
                <div className="text-right mb-4 italic">
                  {project.kotaKab}, {currentDateStr}
                </div>
                <div className="grid grid-cols-2 gap-8 text-center">
                  <div>
                    <p className="font-bold">Disetujui Oleh:</p>
                    <p className="text-slate-600">Pejabat Pembuat Komitmen</p>
                    <div className="h-20" />
                    <p className="font-bold underline">( .................................................. )</p>
                  </div>
                  <div>
                    <p className="font-bold">Dibuat Oleh:</p>
                    <p className="text-slate-600">Konsultan Perencana / Estimator</p>
                    <div className="h-20" />
                    <p className="font-bold underline">( .................................................. )</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

