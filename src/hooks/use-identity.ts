'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { getOrCreateLocalId, linkCloudIdentity, unlinkCloudIdentity, getLocalProfile, isLinkedToCloud, updateLocalPreferences } from '@/lib/auth/local-identity';
import { fullSync, getSyncStatus, queueSync } from '@/lib/auth/cloud-sync';
import type { LocalProfile } from '@/lib/db/indexdb';
import type { SyncStatus, SyncResult } from '@/lib/auth/cloud-sync';

export function useIdentity() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [localId, setLocalId] = useState<string | null>(null);
  const [localProfile, setLocalProfile] = useState<LocalProfile | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isSyncing: false,
    lastSyncAt: null,
    pendingCount: 0,
    lastError: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  
  useEffect(() => {
    const loadIdentity = async () => {
      try {
        const id = await getOrCreateLocalId();
        setLocalId(id);
        const profile = await getLocalProfile();
        setLocalProfile(profile ?? null);
        const status = await getSyncStatus();
        setSyncStatus(status);
      } catch (error) {
        console.error('Failed to load identity:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadIdentity();
  }, []);

  
  useEffect(() => {
    if (!isLoaded) return;

    const handleAuthChange = async () => {
      const profile = await getLocalProfile();
      if (!profile) return;

      if (isSignedIn && user?.id && !profile.cloudUserId) {
        
        
      } else if (!isSignedIn && profile.cloudUserId) {
        
        
      }
      setLocalProfile((await getLocalProfile()) ?? null);
    };

    handleAuthChange();
  }, [isLoaded, isSignedIn, user?.id]);

  
  const refreshSyncStatus = useCallback(async () => {
    const status = await getSyncStatus();
    setSyncStatus(status);
    const profile = await getLocalProfile();
    setLocalProfile(profile ?? null);
  }, []);

  
  const linkCloud = useCallback(async (): Promise<void> => {
    if (!user?.id) throw new Error('No Clerk user to link');
    await linkCloudIdentity(user.id);
    const profile = await getLocalProfile();
    setLocalProfile(profile ?? null);
    const status = await getSyncStatus();
    setSyncStatus(status);
  }, [user?.id]);

  
  const unlinkCloud = useCallback(async (): Promise<void> => {
    await unlinkCloudIdentity();
    await queueSync('localProfile', 'update', { cloudUserId: undefined });
    const profile = await getLocalProfile();
    setLocalProfile(profile ?? null);
    const status = await getSyncStatus();
    setSyncStatus(status);
  }, []);

  
  const sync = useCallback(async (): Promise<SyncResult> => {
    setSyncStatus(prev => ({ ...prev, isSyncing: true, lastError: null }));
    try {
      const result = await fullSync();
      setSyncStatus(prev => ({
        ...prev,
        isSyncing: false,
        lastSyncAt: Date.now(),
        pendingCount: result.pushed + result.pulled,
        lastError: result.errors.length > 0 ? result.errors[0] : null,
      }));
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Sync failed';
      setSyncStatus(prev => ({ ...prev, isSyncing: false, lastError: errorMsg }));
      throw error;
    }
  }, []);

  
  const updatePreferences = useCallback(async (preferences: Partial<LocalProfile['preferences']>): Promise<void> => {
    await updateLocalPreferences(preferences);
    const profile = await getLocalProfile();
    setLocalProfile(profile ?? null);
  }, []);

  
  const queueChange = useCallback(async (
    table: string,
    operation: 'insert' | 'update' | 'delete',
    payload: any
  ): Promise<void> => {
    await queueSync(table, operation, payload);
    const status = await getSyncStatus();
    setSyncStatus(status);
  }, []);

  return {
    
    localId,
    localProfile,
    cloudUserId: user?.id || null,
    isSignedIn: isSignedIn && isLoaded,
    isLoaded: isLoaded && !isLoading,
    syncStatus,

    
    isLinked: !!localProfile?.cloudUserId,
    canSync: !!localProfile?.cloudUserId && isSignedIn && !!user?.id,

    
    linkCloud,
    unlinkCloud,
    sync,
    refreshSyncStatus,
    updatePreferences,
    queueChange,
  };
}