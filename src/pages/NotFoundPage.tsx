import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg border border-[#E2E8F0] shadow-sm max-w-md w-full text-center">
        <div className="text-4xl font-extrabold text-[#0B1B2B] mb-2">404</div>
        <h2 className="text-lg font-bold text-slate-900 mb-2">
          Halaman Tidak Ditemukan
        </h2>
        <p className="text-xs text-[#64748B] mb-6">
          Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <Button
          variant="primary"
          onClick={() => navigate('/')}
          icon={<Home className="w-4 h-4" />}
        >
          Kembali ke Beranda
        </Button>
      </div>
    </div>
  );
};
