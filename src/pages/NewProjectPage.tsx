import React from 'react';
import { ProjectForm } from '@/features/projects';

export const NewProjectPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F1F5F9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto mb-4">
        <h1 className="sr-only">Buat Proyek RAB Baru</h1>
      </div>
      <ProjectForm />
    </div>
  );
};
