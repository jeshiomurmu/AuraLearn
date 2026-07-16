"use client";
import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import {
  User,
  Bell,
  Shield,
  Palette,
  Database,
  Key,
  Globe,
  Moon,
  Sun,
  Monitor,
  Save,
  Loader2,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useSettings } from "@/store/use-settings";
import { CLOUD_PROVIDERS, CLOUD_PROVIDER_LIST, CloudProviderType } from "@/lib/ai/types";
import { EDUCATION_LEVELS, EducationLevel } from "@/lib/education/levels";
import { useTheme } from "next-themes";
import { createClient } from "@/lib/db/supabase-client";
import { toast } from "sonner";
import { useIdentity } from "@/hooks/use-identity";
import { Cloud, RefreshCw } from "lucide-react";

export default function SettingsPage() {

  const {
    provider, setProvider,
    cloudProvider, setCloudProvider,
    cloudSettings, setCloudSetting,
    educationLevel, setEducationLevel,
  } = useSettings();


  const { theme, setTheme } = useTheme();


  const {
    localId,
    localProfile,
    cloudUserId,
    isSignedIn,
    isLoaded: identityLoaded,
    isLinked,
    canSync,
    syncStatus,
    linkCloud,
    unlinkCloud,
    sync,
    refreshSyncStatus,
    updatePreferences,
  } = useIdentity();

  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "data", label: "Data & Storage", icon: Database },
    { id: "ai", label: "AI Settings", icon: Key },
    { id: "identity", label: "Identity & Sync", icon: UserCog },
  ];


  const [settings, setSettings] = useState({
    name: "",
    email: "",
    bio: "Computer Science student passionate about AI and machine learning.",
    language: "en",
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
    twoFactorAuth: false,
    sessionTimeout: 30,
    dataExport: false,
    autoDelete: false,
  });


  const { user, isLoaded } = useUser();
  useEffect(() => {
    if (!isLoaded || !user) return;
    setSettings((prev) => ({
      ...prev,
      name: prev.name || user.fullName || user.username || "",
      email: prev.email || user.primaryEmailAddress?.emailAddress || "",
    }));
  }, [isLoaded, user]);

  const initials = (settings.name || "User")
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSync = async () => {
    if (!canSync) {
      toast.error('Must be linked to cloud and signed in to sync');
      return;
    }
    try {
      const result = await sync();
      if (result.errors.length > 0) {
        toast.error(`Sync completed with errors: ${result.errors.join(', ')}`);
      } else {
        toast.success(`Sync complete: ${result.pushed} pushed, ${result.pulled} pulled`);
      }
    } catch (error) {
      toast.error('Sync failed');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error("User not authenticated");


      const { error } = await supabase.from('profiles').update({
        full_name: settings.name,
        preferred_language: settings.language,

      }).eq('id', user.id);

      if (error) throw error;

      toast.success("Settings saved successfully!");
    } catch (e: any) {
      toast.error(e.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-slate-950 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 shrink-0">
            <nav className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                      isActive
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                    )}
                  >
                    <Icon className={cn("w-5 h-5", isActive && "text-blue-600 dark:text-blue-400")} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          <main className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl">{tabs.find(t => t.id === activeTab)?.label}</CardTitle>
                  <CardDescription>
                    {activeTab === "profile" && "Manage your personal information and public profile"}
                    {activeTab === "appearance" && "Customize how AuraLearn looks and feels"}
                    {activeTab === "notifications" && "Control what notifications you receive"}
                    {activeTab === "security" && "Manage your account security settings"}
                    {activeTab === "data" && "Control your data and storage preferences"}
                    {activeTab === "ai" && "Configure AI model settings and providers"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {activeTab === "profile" && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-full bg-linear-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                          {user?.imageUrl ? (

                            <img src={user.imageUrl} alt={settings.name || "Avatar"} className="w-full h-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                        <div>
                          <Button variant="outline" className="gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Change Avatar
                          </Button>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">JPG, PNG or GIF. Max 2MB.</p>
                        </div>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            value={settings.name}
                            onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={settings.email}
                            onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="bio">Bio</Label>
                        <textarea
                          id="bio"
                          value={settings.bio}
                          onChange={(e) => setSettings({ ...settings, bio: e.target.value })}
                          rows={4}
                          className="mt-1 w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "appearance" && (
                    <div className="space-y-6">
                      <div>
                        <Label>Theme</Label>
                        <div className="mt-4 grid grid-cols-3 gap-4">
                          {[
                            { value: "light", label: "Light", icon: Sun, desc: "Always use light mode" },
                            { value: "dark", label: "Dark", icon: Moon, desc: "Always use dark mode" },
                            { value: "system", label: "System", icon: Monitor, desc: "Match system setting" },
                          ].map((t) => (
                            <button
                              key={t.value}
                              onClick={() => setTheme(t.value)}
                              className={cn(
                                "p-4 rounded-xl border-2 text-left transition-all",
                                theme === t.value
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                              )}
                            >
                              <t.icon className={cn("w-6 h-6 mx-auto mb-2", theme === t.value ? "text-blue-500" : "text-slate-400")} />
                              <div className="font-medium text-center">{t.label}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 text-center mt-1">{t.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      <Separator />
                      <div>
                        <Label>Language</Label>
                        <select
                          value={settings.language}
                          onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                          className="mt-1 w-full max-w-xs px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="en">English</option>
                          <option value="es">Spanish</option>
                          <option value="fr">French</option>
                          <option value="de">German</option>
                          <option value="zh">Chinese</option>
                          <option value="ja">Japanese</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {activeTab === "notifications" && (
                    <div className="space-y-6">
                      {[
                        { key: "emailNotifications", label: "Email Notifications", desc: "Receive email updates about your learning progress" },
                        { key: "pushNotifications", label: "Push Notifications", desc: "Get browser notifications for study reminders" },
                        { key: "weeklyDigest", label: "Weekly Digest", desc: "Receive a weekly summary of your learning activity" },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">{item.label}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>
                          <Switch
                            checked={settings[item.key as keyof typeof settings] as boolean}
                            onCheckedChange={(checked) => setSettings({ ...settings, [item.key]: checked })}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "security" && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">Two-Factor Authentication</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Add an extra layer of security to your account</p>
                        </div>
                        <Switch
                          checked={settings.twoFactorAuth}
                          onCheckedChange={(checked) => setSettings({ ...settings, twoFactorAuth: checked })}
                        />
                      </div>
                      <Separator />
                      <div>
                        <Label>Session Timeout (minutes)</Label>
                        <Input
                          type="number"
                          value={settings.sessionTimeout}
                          onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })}
                          className="mt-1 max-w-xs"
                        />
                      </div>
                      <Separator />
                      <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                        Delete Account
                      </Button>
                    </div>
                  )}

                  {activeTab === "data" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                              <Database className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-slate-900 dark:text-white">247 MB</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">Used</p>
                            </div>
                          </div>
                        </Card>
                        <Card className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                              <Database className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-slate-900 dark:text-white">500 MB</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">Limit</p>
                            </div>
                          </div>
                        </Card>
                        <Card className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
                              <Database className="w-5 h-5 text-violet-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-slate-900 dark:text-white">49%</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">Utilization</p>
                            </div>
                          </div>
                        </Card>
                      </div>
                      <Separator />
                      <div className="space-y-4">
                        {[
                          { key: "dataExport", label: "Auto Export Data", desc: "Automatically export learning data weekly" },
                          { key: "autoDelete", label: "Auto Delete Old Data", desc: "Remove data older than 1 year" },
                        ].map((item) => (
                          <div key={item.key} className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">{item.label}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                            </div>
                            <Switch
                              checked={settings[item.key as keyof typeof settings] as boolean}
                              onCheckedChange={(checked) => setSettings({ ...settings, [item.key]: checked })}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-4">
                        <Button variant="outline">Export All Data</Button>
                        <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">Clear All Data</Button>
                      </div>
                    </div>
                  )}

                  {activeTab === "ai" && (
                    <div className="space-y-6">
                      <div>
                        <Label>AI Provider</Label>
                        <select
                          value={provider === "cloud" ? cloudProvider : "local"}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "local") {
                              setProvider("webgpu");
                            } else {
                              setProvider("cloud");
                              setCloudProvider(val as CloudProviderType);
                            }
                          }}
                          className="mt-1 w-full max-w-xs px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="local">Local (On-Device / WebGPU)</option>
                          {CLOUD_PROVIDER_LIST.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                          {provider === "cloud"
                            ? `Using ${CLOUD_PROVIDERS[cloudProvider]?.label}. Your API key is stored locally in this browser.`
                            : "Runs entirely on your device — no API key required."}
                        </p>
                      </div>

                      <Separator />

                      <div>
                        <Label>Education Level</Label>
                        <select
                          value={educationLevel}
                          onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                          className="mt-1 w-full max-w-xs px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {(Object.keys(EDUCATION_LEVELS) as EducationLevel[]).map((level) => (
                            <option key={level} value={level}>
                              {EDUCATION_LEVELS[level].label}
                            </option>
                          ))}
                        </select>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                          {EDUCATION_LEVELS[educationLevel]?.audience
                            ? `Tailors explanations, vocabulary, and Socratic depth for ${EDUCATION_LEVELS[educationLevel].audience}.`
                            : "Tailors how the tutor explains, questions, and cites sources."}
                        </p>
                      </div>

                      {provider === "cloud" && (
                        <>
                          <Separator />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <Label>API Key</Label>
                              <Input
                                type="password"
                                value={cloudSettings[cloudProvider]?.apiKey || ""}
                                onChange={(e) => setCloudSetting(cloudProvider, { apiKey: e.target.value })}
                                placeholder="sk-..."
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label>Model ID</Label>
                              <Input
                                type="text"
                                value={cloudSettings[cloudProvider]?.model || ""}
                                onChange={(e) => setCloudSetting(cloudProvider, { model: e.target.value })}
                                placeholder={CLOUD_PROVIDERS[cloudProvider]?.defaultModel || "model-id"}
                                className="mt-1"
                              />
                            </div>
                          </div>
                          <div>
                            <Label>Base URL {cloudProvider === "custom" ? "(required)" : "(advanced)"}</Label>
                            <Input
                              type="text"
                              value={cloudSettings[cloudProvider]?.baseURL || ""}
                              onChange={(e) => setCloudSetting(cloudProvider, { baseURL: e.target.value })}
                              placeholder="https://api.openai.com"
                              className='mt-1 max-w-md'
                            />
                          </div>
                          <Separator />
                          <div
                            className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                            <div>
                              <Label>Temperature: {cloudSettings[cloudProvider]?.temperature ?? 0.7}</Label>
                              <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={cloudSettings[cloudProvider]?.temperature ?? 0.7}
                                onChange={(e) => setCloudSetting(cloudProvider, { temperature: parseFloat(e.target.value) })}
                                className="mt-2 w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none accent-blue-500"
                              />
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Controls randomness in responses</p>
                            </div>
                            <div>
                              <Label>Max Tokens: {cloudSettings[cloudProvider]?.maxTokens ?? 2048}</Label>
                              <input
                                type="range"
                                min="512"
                                max="8192"
                                step="512"
                                value={cloudSettings[cloudProvider]?.maxTokens ?? 2048}
                                onChange={(e) => setCloudSetting(cloudProvider, { maxTokens: parseInt(e.target.value) })}
                                className="mt-2 w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none accent-blue-500"
                              />
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Maximum response length</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {activeTab === "identity" && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                          <UserCog className="w-5 h-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">Identity & Cloud Sync</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Manage your local identity and optional cloud synchronization
                          </p>
                        </div>
                      </div>

                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        For detailed identity management, please visit the
                        <a href="/settings/identity" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                          Identity & Sync settings page
                        </a>
                        .
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center">
                              <User className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">Local Identity</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">Always available offline</p>
                            </div>
                          </div>
                          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono break-all">
                            {localId || 'Loading...'}
                          </div>
                        </Card>

                        <Card className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                              <Cloud className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">Cloud Identity</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">
                                {isSignedIn ? 'Signed in with Clerk' : 'Not signed in'}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            {isSignedIn ? `Linked: ${isLinked ? 'Yes' : 'No'}` : 'Sign in to link'}
                          </div>
                        </Card>
                      </div>

                      <Card className="p-4">
                        <div className="flex items-center justify-between">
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
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="gap-1" onClick={handleSync} disabled={!canSync || syncStatus.isSyncing}>
                              <RefreshCw className="w-3 h-3" />
                              Sync Now
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                    <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {isSaving ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}