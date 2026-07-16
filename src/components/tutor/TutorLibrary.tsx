"use client";
import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Plus, BookOpen, Database, FileText, BarChart3, LayoutGrid, Target, Globe, Zap, Settings, Trophy, ExternalLink } from "lucide-react";
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DocumentMetadata } from "@/lib/db/indexdb";

interface TutorLibraryProps {
  docs: DocumentMetadata[];
  selectedDocId: number | null;
  handleSelectDoc: (id: number | null) => void;
  handleNewChat: () => void;
  isUploading: boolean;
  uploadStatus: string;
  storageUsed: string;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  openDocumentInNewTab: (docId: number) => void;
}

export default function TutorLibrary({
  docs,
  selectedDocId,
  handleSelectDoc,
  handleNewChat,
  isUploading,
  uploadStatus,
  storageUsed,
  handleFileUpload,
  openDocumentInNewTab,
}: TutorLibraryProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col h-full p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-bold text-lg flex items-center gap-2 text-white/90">
          <BookOpen className="w-5 h-5 text-blue-400" /> Library
        </h2>
      </div>

      <button
        onClick={handleNewChat}
        className="flex items-center gap-3 px-4 py-3 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-sm transition-all border border-white/5 mb-8"
      >
        <Plus className="w-4 h-4" />
        <span>New Chat</span>
      </button>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">
          Your Documents
        </p>

        {isUploading && (
          <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-sm text-indigo-300 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500 animate-spin" />
              <span className="truncate text-xs">{uploadStatus || "Initializing..."}</span>
            </div>
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-500"
                initial={{ width: 0 }}
                animate={{ width: uploadStatus.includes('%') ? `${uploadStatus.match(/\\d+/)?.[0]}%` : '50%' }}
              />
            </div>
          </div>
        )}

        {docs.length === 0 && !isUploading && (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-slate-500 text-center italic">
            No documents uploaded yet.
          </div>
        )}

        <div className="space-y-1">
          {docs.map(doc => (
            <div
              key={doc.id}
              onClick={() => handleSelectDoc(doc.id || null)}
              className={cn(
                "p-3 rounded-xl transition-all cursor-pointer group flex items-center gap-3 text-sm",
                selectedDocId === doc.id ? "bg-blue-600/20 border border-blue-500/30 text-blue-100" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )}
            >
              <FileText className={cn("w-4 h-4", selectedDocId === doc.id ? "text-blue-400" : "text-slate-600")} />
              <div className="flex flex-col flex-1 overflow-hidden">
                <span className="truncate">{doc.name}</span>
                {doc.courseId && (
                  <span className="text-[9px] text-blue-400/60 uppercase font-bold tracking-tighter">
                    Course: {doc.courseId}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400 hover:bg-blue-500/10"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  openDocumentInNewTab(doc.id!);
                }}
                aria-label="Open PDF in new tab"
              >
                <ExternalLink className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>

        <div className="pt-6 space-y-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">
            Student Workbench
          </p>
          <div className="grid grid-cols-1 gap-1">
            <button
              onClick={() => router.push('/dashboard/tutor/heatmap')}
              className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
            >
              <BarChart3 className="w-4 h-4 text-blue-400" /> <span>Knowledge Heatmap</span>
            </button>
            <button
              onClick={() => router.push('/dashboard/tutor/skills')}
              className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
            >
              <LayoutGrid className="w-4 h-4 text-blue-400" /> <span>Skill Tree</span>
            </button>
            <button
              onClick={() => router.push('/dashboard/tutor/planner')}
              className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
            >
              <Target className="w-4 h-4 text-blue-400" /> <span>Study Planner</span>
            </button>
            <button
              onClick={() => router.push('/dashboard/tutor/import')}
              className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
            >
              <Globe className="w-4 h-4 text-blue-400" /> <span>Import Knowledge</span>
            </button>
            <button
              onClick={() => router.push('/dashboard/tutor/compare')}
              className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
            >
              <Zap className="w-4 h-4 text-blue-400" /> <span>AI Comparison</span>
            </button>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/5 space-y-2">
        <label className="group p-3 rounded-2xl bg-linear-to-br from-blue-600/20 to-violet-600/20 hover:from-blue-600/30 hover:to-violet-600/30 transition-all cursor-pointer flex items-center gap-3 text-xs text-white border border-blue-500/30 shadow-lg shadow-blue-500/5 active:scale-95">
          <div className="p-2 rounded-lg bg-blue-600 text-white group-hover:rotate-12 transition-transform">
            <Plus className="w-4 h-4" />
          </div>
          <span className="flex-1 font-semibold">Upload Knowledge</span>
          <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
        </label>

        <div className="flex items-center justify-between p-3 text-[10px] text-slate-500 rounded-xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-2">
            <Database className="w-3 h-3" />
            <span>Storage</span>
          </div>
          <span className="font-mono">{storageUsed}MB / 500MB</span>
        </div>

        <button
          onClick={() => router.push('/dashboard/tutor/settings')}
          className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
        >
          <Settings className="w-4 h-4" /> <span>Settings</span>
        </button>

        <button
          onClick={() => router.push('/dashboard/tutor/cards')}
          className="w-full flex items-center gap-3 p-3 text-xs text-slate-400 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
        >
          <BookOpen className="w-4 h-4 text-blue-400" /> <span>Manage Cards</span>
        </button>

        <button
          onClick={() => router.push('/dashboard/tutor/study')}
          className="w-full flex items-center gap-3 p-3 text-xs text-white rounded-xl bg-blue-600/20 hover:bg-blue-600/30 transition-all border border-blue-500/30"
        >
          <Trophy className="w-4 h-4 text-blue-400" /> <span>Study Now</span>
        </button>
      </div>
    </div>
  );
}
