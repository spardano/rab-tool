import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { useProjectsStore } from '@/features/projects';

export interface AddCategoryBoxProps {
  projectId: string;
}

export const AddCategoryBox: React.FC<AddCategoryBoxProps> = ({ projectId }) => {
  const [namaKategori, setNamaKategori] = useState('');
  const addCategory = useProjectsStore((s) => s.addCategory);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = namaKategori.trim();
    if (!trimmed) return;

    addCategory(projectId, trimmed);
    setNamaKategori('');
  };

  return (
    <div className="bg-white rounded-lg border-2 border-amber-300/80 p-5 shadow-xs">
      <div className="text-xs font-bold text-slate-800 mb-3">
        Kategori baru
      </div>

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Contoh: Pekerjaan Plesteran"
          value={namaKategori}
          onChange={(e) => setNamaKategori(e.target.value)}
          className="flex-1 h-10 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:border-[#0E7490] text-slate-900 placeholder:text-slate-400"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!namaKategori.trim()}
          className="shrink-0"
        >
          Tambah kategori
        </Button>
      </form>

      <div className="text-xs text-[#64748B] mt-2">
        Nomor kategori (A, B, C, ...) dibuat otomatis.
      </div>
    </div>
  );
};
