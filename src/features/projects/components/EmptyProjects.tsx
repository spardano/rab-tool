import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';

export const EmptyProjects: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-sky-100 flex items-center justify-center text-sky-700 mb-6 shadow-xs">
        <Home className="w-8 h-8" />
      </div>

      <h2 className="text-xl font-bold text-slate-900 mb-2">Belum ada proyek</h2>
      <p className="text-sm text-[#64748B] max-w-md mb-6 leading-relaxed">
        Buat RAB pertama Anda. Hanya butuh beberapa menit.
      </p>

      <Button
        variant="primary"
        size="md"
        onClick={() => navigate('/new')}
      >
        + Proyek baru
      </Button>
    </div>
  );
};
