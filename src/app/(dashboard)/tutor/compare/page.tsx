"use client";
import React from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  BookOpen,
  Zap,
  Search,
  Calculator,
  ArrowUpRight,
  CheckCircle2,
  Circle
} from "lucide-react";
import { cn } from "@/lib/utils";

const competitors = [
  {
    name: "AuraLearn",
    bestFor: "All-in-One Mastery",
    style: "Socratic + Workbench (SRS, Heatmaps, Skill Trees)",
    free: "Everything (Local-first, Private)",
    paid: "None (Free Open Source)",
    icon: <Trophy className="w-5 h-5 text-blue-400" />,
    color: "bg-blue-500/20 border-blue-500/30 text-blue-400",
    isBest: true,
  },
  {
    name: "Khanmigo",
    bestFor: "Math, Science, K-12",
    style: "Socratic Guiding (Questions, no direct answers)",
    free: "Core Khan Academy videos/exercises are free",
    paid: "$4/mo: Full interactive AI tutor, essay coach, and progress tracking.",
    icon: <BookOpen className="w-5 h-5 text-slate-400" />,
    color: "bg-white/5 border-white/10 text-slate-400",
    isBest: false,
  },
  {
    name: "NotebookLM",
    bestFor: "Textbooks & Notes",
    style: "Source-driven Q&A & Audio Summaries",
    free: "All Features Free: 50 notebooks, up to 500,000 words per source.",
    paid: "None (Completely Free).",
    icon: <Zap className="w-5 h-5 text-slate-400" />,
    color: "bg-white/5 border-white/10 text-slate-400",
    isBest: false,
  },
  {
    name: "StudyFetch",
    bestFor: "Coursework & Lectures",
    style: "Gamified study & audio lecture tracking",
    free: "Basic document uploads and standard summaries.",
    paid: "~$12–$20/mo: Continuous live voice tutoring, automated flashcards, and study schedules.",
    icon: <Search className="w-5 h-5 text-slate-400" />,
    color: "bg-white/5 border-white/10 text-slate-400",
    isBest: false,
  },
  {
    name: "Perplexity AI",
    bestFor: "Research & Essays",
    style: "Research-first fact-finding with citations",
    free: "Unlimited standard academic searches with inline citations.",
    paid: "$20/mo: Pro models, file uploads, and exhaustive \"Deep Research\" mode.",
    icon: <Search className="w-5 h-5 text-slate-400" />,
    color: "bg-white/5 border-white/10 text-slate-400",
    isBest: false,
  },
  {
    name: "Wolfram Alpha",
    bestFor: "Advanced Math & Physics",
    style: "Rules-based step-by-step computation",
    free: "Standard mathematical answers and plots.",
    paid: "~$7.25/mo: Complete, detailed step-by-step guides and practice problem sheets.",
    icon: <Calculator className="w-5 h-5 text-slate-400" />,
    color: "bg-white/5 border-white/10 text-slate-400",
    isBest: false,
  },
];

export default function ComparePage() {
  return (
    <div className="min-h-screen w-full bg-[#131314] text-[#e3e3e3] p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tight text-white">
            Competitive <span className="text-blue-500">Landscape</span>
          </h1>
          <p className="text-slate-400 max-w-2xl leading-relaxed">
            AuraLearn integrates the best of Socratic tutoring, research-first discovery, and a powerful learning workbench into a single local-first experience.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">AI Tutor</th>
                  <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Best For</th>
                  <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Learning Style</th>
                  <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Core Free Features</th>
                  <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Paid Features & Pricing</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((comp, i) => (
                  <motion.tr
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={comp.name}
                    className={cn(
                      "border-b border-white/5 transition-all hover:bg-white/2",
                      comp.isBest && "bg-blue-500/5"
                    )}
                  >
                    <td className="p-6">
                      <div className={cn(
                        "flex items-center gap-3 px-3 py-1.5 rounded-full border w-fit transition-all",
                        comp.color
                      )}>
                        {comp.icon}
                        <span className="text-sm font-bold">{comp.name}</span>
                      </div>
                    </td>
                    <td className="p-6 text-sm text-slate-300">{comp.bestFor}</td>
                    <td className="p-6 text-sm text-slate-400 leading-relaxed">{comp.style}</td>
                    <td className="p-6 text-sm text-slate-300 leading-relaxed">{comp.free}</td>
                    <td className="p-6 text-sm text-slate-500 italic">{comp.paid}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-blue-600/10 border border-blue-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white">Privacy First</h3>
            <p className="text-sm text-slate-400">Everything stays on your device. No cloud storage, no data harvesting.</p>
          </div>
          <div className="p-6 rounded-2xl bg-purple-600/10 border border-purple-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white">Workbench Tools</h3>
            <p className="text-sm text-slate-400">Built-in SRS, Mastery Heatmaps, and Skill Trees to track actual progress.</p>
          </div>
          <div className="p-6 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white">Socratic AI</h3>
            <p className="text-sm text-slate-400">Guided learning that focuses on understanding rather than just providing answers.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
