"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Calendar, CheckCircle2, Circle, Trash2, ArrowLeft, Target, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, Goal } from "@/lib/db/indexdb";
import { rewardGoalCompletion } from "@/lib/stats";

export default function StudyPlannerPage() {
    const router = useRouter();
    const [goals, setGoals] = useState<Goal[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newGoal, setNewGoal] = useState({
        description: "",
        deadline: Date.now(),
        status: 'pending' as const,
        milestones: [] as any[]
    });

    useEffect(() => {
        loadGoals();
    }, []);

    async function loadGoals() {
        const allGoals = await db.goals.toArray();
        setGoals(allGoals.sort((a, b) => a.deadline - b.deadline));
    }

    async function handleCreateGoal() {
        if (!newGoal.description) return;
        await db.goals.add({
            ...newGoal,
            milestones: []
        });
        setNewGoal({ description: "", deadline: Date.now(), status: 'pending', milestones: [] });
        setIsModalOpen(false);
        await loadGoals();
    }

    async function toggleGoalStatus(id: number) {
        const goal = await db.goals.get(id);
        if (!goal) return;
        const newStatus = goal.status === 'achieved' ? 'pending' : 'achieved';
        await db.goals.update(id, { status: newStatus });

        if (newStatus === 'achieved') {
            await rewardGoalCompletion();
        }

        await loadGoals();
    }

    async function deleteGoal(id: number) {
        if (confirm("Delete this study goal?")) {
            await db.goals.delete(id);
            await loadGoals();
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#131314] text-[#e3e3e3] font-sans p-6">
            <div className="max-w-4xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard/tutor')}
                            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Study Planner</h1>
                            <p className="text-slate-500 text-sm">Break down your syllabus into daily, achievable goals.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all"
                    >
                        <Plus className="w-4 h-4" /> Add Goal
                    </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                            <div className="flex items-center gap-3 mb-4 text-blue-400">
                                <Target className="w-5 h-5" />
                                <span className="text-xs font-bold uppercase tracking-widest">Overall Progress</span>
                            </div>
                            <div className="text-4xl font-black text-white mb-2">
                                {goals.length > 0
                                    ? Math.round((goals.filter(g => g.status === 'achieved').length / goals.length) * 100)
                                    : 0}%
                            </div>
                            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-blue-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(goals.filter(g => g.status === 'achieved').length / (goals.length || 1)) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                            <div className="flex items-center gap-3 mb-4 text-emerald-400">
                                <Clock className="w-5 h-5" />
                                <span className="text-xs font-bold uppercase tracking-widest">Upcoming Deadlines</span>
                            </div>
                            <div className="space-y-3">
                                {goals.filter(g => g.status === 'pending').slice(0, 3).map(goal => (
                                    <div key={goal.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                                        <span className="text-xs text-slate-300 truncate">{goal.description}</span>
                                        <span className="text-[10px] font-mono text-slate-500">{new Date(goal.deadline).toLocaleDateString()}</span>
                                    </div>
                                ))}
                                {goals.filter(g => g.status === 'pending').length === 0 && <p className="text-xs text-slate-600 italic">No pending goals.</p>}
                            </div>
                        </div>
                    </div>

                    {}
                    <div className="lg:col-span-2 space-y-4">
                        <AnimatePresence mode="popLayout">
                            {goals.length === 0 ? (
                                <div className="p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500">
                                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p>Your planner is empty. Start by adding some study goals!</p>
                                </div>
                            ) : (
                                goals.map((goal) => (
                                    <motion.div
                                        key={goal.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className={cn(
                                            "p-4 rounded-2xl border transition-all flex items-center justify-between group",
                                            goal.status === 'achieved'
                                                ? "bg-emerald-500/5 border-emerald-500/20 text-slate-500"
                                                : "bg-white/5 border-white/10 text-slate-200 hover:border-blue-500/30"
                                        )}
                                    >
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => toggleGoalStatus(goal.id!)}
                                                className={cn(
                                                    "transition-colors",
                                                    goal.status === 'achieved' ? "text-emerald-500" : "text-slate-600 hover:text-blue-400"
                                                )}
                                            >
                                                {goal.status === 'achieved' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                            </button>
                                            <div>
                                                <p className={cn("text-sm font-medium transition-all", goal.status === 'achieved' && "line-through opacity-50")}>
                                                    {goal.description}
                                                </p>
                                                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-tighter">
                                                    Deadline: {new Date(goal.deadline).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => deleteGoal(goal.id!)}
                                            className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/20 text-slate-600 hover:text-red-400 transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-[#1e1f20] border border-white/10 p-8 rounded-3xl max-w-md w-full relative"
                            >
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white transition-all"
                                >
                                    ✕
                                </button>
                                <h3 className="text-2xl font-bold text-white mb-6">Set Study Goal</h3>
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Goal Description</label>
                                        <input
                                            type="text"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            placeholder="e.g. Finish Chapter 4 of Organic Chemistry"
                                            value={newGoal.description}
                                            onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Deadline</label>
                                        <input
                                            type="date"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={new Date(newGoal.deadline).toISOString().split('T')[0]}
                                            onChange={(e) => setNewGoal({ ...newGoal, deadline: new Date(e.target.value).getTime() })}
                                        />
                                    </div>
                                    <button
                                        onClick={handleCreateGoal}
                                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold transition-all"
                                    >
                                        Add to Planner
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
