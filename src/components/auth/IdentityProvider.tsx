'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useIdentity } from '@/hooks/use-identity';

interface IdentityContextType {
  localId: string | null;
  localProfile: ReturnType<typeof useIdentity>['localProfile'];
  cloudUserId: string | null;
  isSignedIn: boolean | undefined;
  isLoaded: boolean;
  syncStatus: ReturnType<typeof useIdentity>['syncStatus'];
  isLinked: boolean;
  canSync: boolean | undefined;
  linkCloud: () => Promise<void>;
  unlinkCloud: () => Promise<void>;
  sync: ReturnType<typeof useIdentity>['sync'];
  refreshSyncStatus: () => Promise<void>;
  updatePreferences: (preferences: Parameters<ReturnType<typeof useIdentity>['updatePreferences']>[0]) => Promise<void>;
  queueChange: (table: string, operation: 'insert' | 'update' | 'delete', payload: any) => Promise<void>;
}

const IdentityContext = createContext<IdentityContextType | null>(null);

export function IdentityProvider({ children }: { children: ReactNode }) {
  const identity = useIdentity();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  
  if (!isClient) {
    return (
      <IdentityContext.Provider value={null as any}>
        {children}
      </IdentityContext.Provider>
    );
  }

  return (
    <IdentityContext.Provider value={identity}>
      {children}
    </IdentityContext.Provider>
  );
}

export function useIdentityContext(): IdentityContextType {
  const context = useContext(IdentityContext);
  if (!context) {
    throw new Error('useIdentityContext must be used within an IdentityProvider');
  }
  return context;
}