"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Globe,

    FileText,
    Upload,
    ChevronLeft,
    Loader2,
    CheckCircle2,
    AlertCircle
} from "lucide-react";
import { Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { ingestURL, ingestYouTube, ingestText } from "@/lib/ingestion";

export default function ImportPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'url' | 'youtube' | 'file'>('url');
    const [input, setInput] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [progress, setProgress] = useState({ message: "", percent: 0 });

    const handleImport = async () => {
        if (!input) return;
        setIsProcessing(true);
        setStatus(null);
        setProgress({ message: "Initializing...", percent: 0 });

        try {
            let result;
            if (activeTab === 'url') {
                result = await ingestURL(input, {
                    onProgress: (p) => setProgress({ message: p.message, percent: p.percent }),
                });
            } else if (activeTab === 'youtube') {
                result = await ingestYouTube(input, {
                    onProgress: (p) => setProgress({ message: p.message, percent: p.percent }),
                });
            } else {
                setStatus({ type: 'error', message: "Please use the file upload area below." });
                setIsProcessing(false);
                return;
            }

            setStatus({ type: 'success', message: `Successfully imported content! Document ID: ${result.docId} (${result.chunkCount} chunks)` });
        } catch (e: any) {
            setStatus({ type: 'error', message: e.message });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessing(true);
        setStatus(null);
        setProgress({ message: "Reading file...", percent: 10 });

        try {
            if (file.type === "text/plain" || file.name.endsWith('.txt')) {
                const text = await file.text();
                const result = await ingestText(text, {
                    onProgress: (p) => setProgress({ message: p.message, percent: p.percent }),
                }, { storeLocally: true }, { name: file.name });
                setStatus({ type: 'success', message: `Successfully imported text file! Document ID: ${result.docId} (${result.chunkCount} chunks)` });
            } else if (file.type === "application/pdf" || file.name.endsWith('.pdf')) {
                setStatus({ type: 'error', message: "PDFs are imported via the main Tutor upload. Please use that for PDFs." });
            } else {
                setStatus({ type: 'error', message: `Unsupported file format (.${file.name.split('.').pop()}). Only .txt is currently supported in this quick-import tool.` });
            }
        } catch (e: any) {
            setStatus({ type: 'error', message: e.message });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#131314] text-slate-200 font-sans p-6">
            <div className="max-w-3xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard/tutor')}
                            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Import Knowledge</h1>
                            <p className="text-slate-500 text-sm">Bring external content into your personal learning brain.</p>
                        </div>
                    </div>
                </header>

                <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl">
                    <div className="flex border-b border-white/10">
                        {[
                            { id: 'url', label: 'Web URL', icon: Globe },
                            { id: 'youtube', label: 'YouTube', icon: Video },
                            { id: 'file', label: 'Files', icon: FileText },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id as any);
                                    setStatus(null);
                                    setInput("");
                                }}
                                className={cn(
                                    "flex-1 py-4 px-6 text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                                    activeTab === tab.id
                                        ? "bg-white/5 text-blue-400 border-b-2 border-blue-500"
                                        : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                )}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="p-8">
                        <div className="space-y-6">
                            <div className="relative">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">
                                    {activeTab === 'url' ? "Paste Website URL" : activeTab === 'youtube' ? "Paste YouTube Video URL" : "Upload Document"}
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pr-32 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder={activeTab === 'url' ? "https://en.wikipedia.org/wiki/Quantum_Mechanics" : activeTab === 'youtube' ? "https://www.youtube.com/watch?v=..." : "Upload a file below"}
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        disabled={isProcessing || activeTab === 'file'}
                                    />
                                    {activeTab !== 'file' && (
                                        <button
                                            onClick={handleImport}
                                            disabled={isProcessing || !input}
                                            className={cn(
                                                "absolute right-2 top-2 bottom-2 px-6 rounded-xl text-sm font-semibold transition-all flex items-center gap-2",
                                                isProcessing || !input
                                                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                                                    : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                                            )}
                                        >
                                            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                            Import
                                        </button>
                                    )}
                                </div>
                                {activeTab === 'file' && (
                                    <div className="mt-4">
                                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group">
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-8 h-8 text-slate-500 group-hover:text-blue-400 transition-colors mb-2" />
                                                <p className="text-xs text-slate-500 group-hover:text-slate-300">Click to upload .txt file</p>
                                            </div>
                                            <input type="file" className="hidden" accept=".txt" onChange={handleFileUpload} disabled={isProcessing} />
                                        </label>
                                    </div>
                                )}
                            </div>

                            <AnimatePresence>
                                {isProcessing && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex flex-col items-center gap-3"
                                    >
                                        <div className="w-full max-w-xs space-y-2">
                                            <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                                                <span>{progress.message}</span>
                                                <span>{progress.percent}%</span>
                                            </div>
                                            <div className="h-1 w-full bg-blue-500/20 rounded-full overflow-hidden">
                                                <motion.div
                                                    className="h-full bg-blue-500"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progress.percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {status && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className={cn(
                                        "p-4 rounded-2xl border flex items-start gap-3",
                                        status.type === 'success'
                                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                            : "bg-red-500/10 border-red-500/20 text-red-400"
                                    )}
                                >
                                    {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                                    <p className="text-sm font-medium">{status.message}</p>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
                        <Globe className="w-6 h-6 text-blue-400 mb-4" />
                        <h3 className="font-bold text-white mb-2">Web-to-Brain</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">Instantly convert any educational article or wiki page into AI-powered study notes.</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
                        <Video className="w-6 h-6 text-red-400 mb-4" />
                        <h3 className="font-bold text-white mb-2">Video Synthesis</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">Extract transcripts from educational videos and transform them into structured knowledge.</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
                        <FileText className="w-6 h-6 text-emerald-400 mb-4" />
                        <h3 className="font-bold text-white mb-2">Document Suite</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">Upload PDFs, .docx, or .epub files to build a comprehensive RAG knowledge base.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
