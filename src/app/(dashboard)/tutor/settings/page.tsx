"use client";
import React, { useState } from "react";
import { useSettings } from "@/store/use-settings";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, ShieldCheck, Cpu, Cloud, Globe, CheckCircle2, Link as LinkIcon, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { CloudProviderType, CLOUD_PROVIDER_LIST } from "@/lib/ai/types";

export default function SettingsPage() {
    const {
        provider,
        setProvider,
        cloudProvider,
        setCloudProvider,
        cloudSettings,
        setCloudSetting
    } = useSettings();

    const [saved, setSaved] = useState(false);

    const currentSettings = cloudSettings[cloudProvider] || { apiKey: '', baseURL: '', model: '' };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const providers: { id: CloudProviderType; name: string }[] = CLOUD_PROVIDER_LIST.map((p) => ({
        id: p.id,
        name: p.label,
    }));

    return (
        <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
            <main className="flex-1 flex flex-col items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl w-full glass p-8 rounded-3xl border border-slate-800 relative"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <Settings className="w-6 h-6 text-indigo-400" />
                            <h1 className="text-3xl font-bold">Tutor Settings</h1>
                        </div>
                        <AnimatePresence>
                            {saved && (
                                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                                    <CheckCircle2 className="w-4 h-4" /> Saved
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-slate-400 mb-3 block">Intelligence Engine</label>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: 'webgpu', name: 'WebGPU', icon: <Cpu />, desc: 'Local GPU' },
                                    { id: 'wasm', name: 'WASM', icon: <Globe />, desc: 'Local CPU' },
                                    { id: 'cloud', name: 'Cloud API', icon: <Cloud />, desc: 'Custom Provider' },
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => setProvider(opt.id as any)}
                                        className={cn(
                                            "p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 text-center",
                                            provider === opt.id ? "bg-indigo-600/20 border-indigo-500 text-white" : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500"
                                        )}
                                    >
                                        {opt.icon}
                                        <span className="font-bold">{opt.name}</span>
                                        <span className="text-[10px] opacity-60">{opt.desc}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <AnimatePresence>
                            {provider === 'cloud' && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 pt-4 border-t border-slate-800">
                                    <p className="text-sm text-slate-400 mb-4 flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4" /> Your keys are stored locally in your browser.
                                    </p>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs uppercase font-bold text-slate-500">Select Provider</label>
                                        <select
                                            value={cloudProvider}
                                            onChange={(e) => setCloudProvider(e.target.value as CloudProviderType)}
                                            className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none transition-all appearance-none"
                                        >
                                            {providers.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs uppercase font-bold text-slate-500 flex items-center gap-2">
                                            <LinkIcon className="w-3 h-3" /> Base URL
                                        </label>
                                        <input
                                            type="text"
                                            value={currentSettings.baseURL}
                                            onChange={(e) => setCloudSetting(cloudProvider, { baseURL: e.target.value })}
                                            className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none transition-all"
                                            placeholder="https://api.example.com" />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs uppercase font-bold text-slate-500 flex items-center gap-2">
                                            <Hash className="w-3 h-3" /> Model ID
                                        </label>
                                        <input
                                            type="text"
                                            value={currentSettings.model}
                                            onChange={(e) => setCloudSetting(cloudProvider, { model: e.target.value })}
                                            className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none transition-all"
                                            placeholder="gpt-4o"
                                        />
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs uppercase font-bold text-slate-500">API Key</label>
                                        <input
                                            type="password"
                                            value={currentSettings.apiKey}
                                            onChange={(e) => setCloudSetting(cloudProvider, { apiKey: e.target.value })}
                                            className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none transition-all"
                                            placeholder="sk-..."
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button onClick={handleSave} className="w-full mt-8 p-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all active:scale-95">
                        Save Configuration
                    </button>
                </motion.div>
            </main>
        </div>
    );
}
