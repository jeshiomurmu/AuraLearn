'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Cloud,
  Link,
  Unlink2,
  RefreshCw,
  Shield,
  AlertCircle,
  CheckCircle,
  Loader2,
  Download,
  Upload,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { useIdentity } from '@/hooks/use-identity';
import { toast } from 'sonner';

export default function IdentitySettingsPage() {
  const {
    localId,
    localProfile,
    cloudUserId,
    isSignedIn,
    isLoaded,
    isLinked,
    canSync,
    syncStatus,
    linkCloud,
    unlinkCloud,
    sync,
    refreshSyncStatus,
    updatePreferences,
  } = useIdentity();

  const [isLinking, setIsLinking] = useState(false);
  const [isUnlinking, setIsUnlinking] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleLinkCloud = async () => {
    if (!cloudUserId) {
      toast.error('Please sign in with Clerk first');
      return;
    }
    setIsLinking(true);
    try {
      await linkCloud();
      toast.success('Linked to cloud identity');
    } catch (error) {
      toast.error('Failed to link cloud identity');
    } finally {
      setIsLinking(false);
    }
  };

  const handleUnlinkCloud = async () => {
    setIsUnlinking(true);
    try {
      await unlinkCloud();
      toast.success('Unlinked from cloud identity');
    } catch (error) {
      toast.error('Failed to unlink cloud identity');
    } finally {
      setIsUnlinking(false);
    }
  };

  const handleSync = async () => {
    if (!canSync) {
      toast.error('Must be linked to cloud and signed in to sync');
      return;
    }
    setIsSyncing(true);
    try {
      const result = await sync();
      if (result.errors.length > 0) {
        toast.error(`Sync completed with errors: ${result.errors.join(', ')}`);
      } else {
        toast.success(`Sync complete: ${result.pushed} pushed, ${result.pulled} pulled`);
      }
    } catch (error) {
      toast.error('Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRefreshStatus = async () => {
    await refreshSyncStatus();
    toast.success('Status refreshed');
  };

  const handleAutoSyncToggle = async (checked: boolean) => {
    await updatePreferences({ autoSync: checked });
  };

  const handleWifiOnlyToggle = async (checked: boolean) => {
    await updatePreferences({ syncOnWifiOnly: checked });
  };

  const copyLocalId = () => {
    if (localId) {
      navigator.clipboard.writeText(localId);
      toast.success('Local ID copied to clipboard');
    }
  };

  const formatTimestamp = (timestamp: number | null | undefined) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleString();
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Local Identity</CardTitle>
              <CardDescription>Your anonymous local-first identity. Works entirely offline.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-violet-500/10 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-violet-500" />
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-white">Local User ID</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-mono break-all max-w-xs">
                  {localId || 'Generating...'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={copyLocalId} className="gap-2">
              <Download className="w-4 h-4" />
              Copy
            </Button>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <p className="text-slate-500 dark:text-slate-400">Created</p>
              <p className="font-medium text-slate-900 dark:text-white">
                {localProfile ? formatTimestamp(localProfile.createdAt) : 'Unknown'}
              </p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <p className="text-slate-500 dark:text-slate-400">Last Sync</p>
              <p className="font-medium text-slate-900 dark:text-white">
                {formatTimestamp(localProfile?.lastSyncAt)}
              </p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <p className="text-slate-500 dark:text-slate-400">Cloud Linked</p>
              <p className="font-medium text-slate-900 dark:text-white">
                {isLinked ? 'Yes' : 'No'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">Local-First Mode</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  All data stored locally in IndexedDB. No account required.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <span className="text-sm">Active</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Cloud Identity (Optional)</CardTitle>
              <CardDescription>
                Link your Clerk account to enable cross-device sync, server RAG, and teacher features.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                {isSignedIn ? (
                  <Cloud className="w-6 h-6 text-blue-500" />
                ) : (
                  <User className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  {isSignedIn ? 'Signed in with Clerk' : 'Not signed in'}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {isSignedIn ? `User ID: ${cloudUserId?.slice(0, 20)}...` : 'Sign in to link cloud identity'}
                </p>
              </div>
            </div>
            {isSignedIn && !isLinked && !isLinking && (
              <Button onClick={handleLinkCloud} className="gap-2">
                <Link className="w-4 h-4" />
                Link Cloud Identity
              </Button>
            )}
            {isLinked && !isUnlinking && (
              <Button variant="outline" onClick={handleUnlinkCloud} className="gap-2 text-red-600 border-red-200 hover:bg-red-50">
                <Unlink2 className="w-4 h-4" />
                Unlink
              </Button>
            )}
            {(isLinking || isUnlinking) && (
              <Button disabled className="gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {isLinking ? 'Linking...' : 'Unlinking...'}
              </Button>
            )}
          </div>

          {isLinked && (
            <>
              <Separator />

              {}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                      {syncStatus.isSyncing ? (
                        <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                      ) : syncStatus.pendingCount > 0 ? (
                        <Upload className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Sync Status</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {syncStatus.isSyncing
                          ? 'Syncing...'
                          : syncStatus.pendingCount > 0
                          ? `${syncStatus.pendingCount} changes pending`
                          : 'Up to date'}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleSync}
                    disabled={isSyncing || !canSync || syncStatus.isSyncing}
                    className="gap-2"
                  >
                    {isSyncing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Sync Now
                      </>
                    )}
                  </Button>
                </div>

                {syncStatus.lastError && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">{syncStatus.lastError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400">Last Sync</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {formatTimestamp(syncStatus.lastSyncAt)}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400">Pending Changes</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {syncStatus.pendingCount}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400">Status</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {syncStatus.isSyncing ? 'Syncing...' : 'Idle'}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {}
              <div className="space-y-4">
                <h4 className="font-medium text-slate-900 dark:text-white">Sync Preferences</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Auto Sync</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Automatically sync when online
                    </p>
                  </div>
                  <Switch
                    checked={localProfile?.preferences.autoSync ?? true}
                    onCheckedChange={handleAutoSyncToggle}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Wi-Fi Only</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Only sync on Wi-Fi to save data
                    </p>
                  </div>
                  <Switch
                    checked={localProfile?.preferences.syncOnWifiOnly ?? true}
                    onCheckedChange={handleWifiOnlyToggle}
                  />
                </div>
              </div>

              <Separator />

              {}
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={handleRefreshStatus} className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Refresh Status
                </Button>
                <Button variant="outline" onClick={handleSync} disabled={isSyncing || !canSync} className="gap-2">
                  <Upload className="w-4 h-4" />
                  Push to Cloud
                </Button>
                <Button variant="outline" onClick={handleSync} disabled={isSyncing || !canSync} className="gap-2">
                  <Download className="w-4 h-4" />
                  Pull from Cloud
                </Button>
              </div>
            </>
          )}

          {!isSignedIn && (
            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-medium text-amber-900 dark:text-amber-100">Sign in to enable cloud features</p>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Go to the login page to sign in with Clerk, then return here to link your identity.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!isLinked && isSignedIn && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
              <div className="flex items-center gap-3">
                <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100">Cloud identity available</p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Click "Link Cloud Identity" to connect your Clerk account and enable sync.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
              <Download className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Data Management</CardTitle>
              <CardDescription>Export or clear your local data.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Export All Data</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Download a JSON file with all your local data (documents, flashcards, notes, etc.)
              </p>
            </div>
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <div>
              <p className="font-medium text-red-900 dark:text-red-100">Clear All Local Data</p>
              <p className="text-sm text-red-700 dark:text-red-300">
                Permanently delete all local data. This cannot be undone.
              </p>
            </div>
            <Button variant="outline" className="gap-2 text-red-600 border-red-200 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
              Clear Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">What You Get</CardTitle>
          <CardDescription>Compare local-first vs cloud-linked features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left p-3 font-medium text-slate-500 dark:text-slate-400">Feature</th>
                  <th className="text-center p-3 font-medium text-slate-500 dark:text-slate-400 w-32">
                    Local-First
                  </th>
                  <th className="text-center p-3 font-medium text-slate-500 dark:text-slate-400 w-32">
                    Cloud Linked
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <FeatureRow feature="Offline access" local={true} cloud={true} />
                <FeatureRow feature="Local RAG (384-dim)" local={true} cloud={true} />
                <FeatureRow feature="Document upload & parsing" local={true} cloud={true} />
                <FeatureRow feature="Flashcards & quizzes" local={true} cloud={true} />
                <FeatureRow feature="Study planner" local={true} cloud={true} />
                <FeatureRow feature="Cross-device sync" local={false} cloud={true} />
                <FeatureRow feature="Server RAG (Supabase)" local={false} cloud={true} />
                <FeatureRow feature="Teacher features" local={false} cloud={true} />
                <FeatureRow feature="Study rooms" local={false} cloud={true} />
                <FeatureRow feature="Career guidance" local={false} cloud={true} />
                <FeatureRow feature="Scholarships" local={false} cloud={true} />
                <FeatureRow feature="Research assistant" local={false} cloud={true} />
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function FeatureRow({ feature, local, cloud }: { feature: string; local: boolean; cloud: boolean }) {
  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td className="p-3 text-slate-900 dark:text-white">{feature}</td>
      <td className="text-center p-3">
        {local ? (
          <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </td>
      <td className="text-center p-3">
        {cloud ? (
          <CheckCircle className="w-5 h-5 text-blue-500 mx-auto" />
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}