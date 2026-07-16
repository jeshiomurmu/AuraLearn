import { db } from '@/lib/db/indexdb';
import type { LocalProfile as DBLocalProfile } from '@/lib/db/indexdb';
import { v4 as uuidv4 } from 'uuid';

export type LocalProfile = DBLocalProfile;

export async function getOrCreateLocalId(): Promise<string> {
  const profile = await db.localProfile.get('current');
  if (profile?.localId) return profile.localId;

  const localId = uuidv4();
  const newProfile: LocalProfile = {
    id: 'current',
    localId,
    createdAt: Date.now(),
    preferences: {
      autoSync: true,
      syncOnWifiOnly: true,
    },
  };

  await db.localProfile.put(newProfile);
  return localId;
}

export async function linkCloudIdentity(cloudUserId: string): Promise<void> {
  await db.localProfile.update('current', {
    cloudUserId,
    lastSyncAt: Date.now(),
  });
}

export async function unlinkCloudIdentity(): Promise<void> {
  await db.localProfile.update('current', { cloudUserId: undefined });
}

export async function getLocalProfile(): Promise<LocalProfile | undefined> {
  return db.localProfile.get('current');
}

export async function updateLocalPreferences(preferences: Partial<LocalProfile['preferences']>): Promise<void> {
  const profile = await db.localProfile.get('current');
  if (profile) {
    await db.localProfile.update('current', {
      preferences: { ...profile.preferences, ...preferences },
    });
  }
}

export async function isLinkedToCloud(): Promise<boolean> {
  const profile = await db.localProfile.get('current');
  return !!profile?.cloudUserId;
}

export async function getCloudUserId(): Promise<string | undefined> {
  const profile = await db.localProfile.get('current');
  return profile?.cloudUserId;
}