import React from 'react';

export const SidebarLoading: React.FC = () => {
  return (
    <div className="flex flex-col gap-3 animate-pulse" aria-busy="true" aria-label="Memuat rekomendasi">
      {[1, 2, 3].map((n) => (
        <div key={n} className="p-3.5 rounded-lg border border-slate-200 bg-white">
          <div className="flex justify-between items-center mb-3">
            <div className="h-5 w-14 bg-slate-200 rounded" />
            <div className="h-7 w-16 bg-slate-200 rounded" />
          </div>
          <div className="h-4 w-5/6 bg-slate-200 rounded mb-2" />
          <div className="h-4 w-3/4 bg-slate-200 rounded mb-3" />
          <div className="h-3 w-1/3 bg-slate-200 rounded" />
        </div>
      ))}
    </div>
  );
};
