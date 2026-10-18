import React from 'react';
import { AuthProvider } from '@/features/auth';
import { useProjectCloudSync } from '@/features/projects/hooks/useProjectCloudSync';

const CloudSyncBridge: React.FC = () => {
  useProjectCloudSync();
  return null;
};

export interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <AuthProvider>
      <CloudSyncBridge />
      {children}
    </AuthProvider>
  );
};
