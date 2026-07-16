"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle2, RotateCcw, Trophy, Brain, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, Flashcard } from "@/lib/db/indexdb";
import { calculateNextReview, SRSQuality } from "@/lib/srs";
import { rewardStudySession } from "@/lib/stats";
import { useTutorStore } from "@/store/use-tutor-store";

export default function StudyPage() {
    const router = useRouter();
    const { selectedDocId } = useTutorStore();
    const [dueCards, setDueCards] = useState<Flashcard[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [sessionStats, setSessionStats] = useState({ reviewed: 0, correct: 0 });

    useEffect(() => {
        loadDueCards();
    }, [selectedDocId]);

    async function loadDueCards() {
        setIsLoading(true);
        try {
            const allCards = await db.flashcards.toArray();
            const now = Date.now();
            const due = allCards.filter(card => card.nextReview <= now);
            setDueCards(due);
        } catch (e) {
            console.error("Error loading due cards:", e);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleRate(quality: SRSQuality) {
        const card = dueCards[currentIndex];
        if (!card) return;

        const updatedCard = calculateNextReview(card, quality);
        await db.flashcards.update(card.id!, updatedCard);

        const updatedStats = {
            reviewed: sessionStats.reviewed + 1,
            correct: quality >= 3 ? sessionStats.correct + 1 : sessionStats.correct
        };
        setSessionStats(updatedStats);

        if (currentIndex + 1 >= dueCards.length) {
            await rewardStudySession(updatedStats.reviewed, updatedStats.correct / (updatedStats.reviewed || 1));
        }

        setIsFlipped(false);
        setCurrentIndex(prev => prev + 1);
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen w-full bg-[#131314] text-white">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                <p className="text-slate-400">Gathering your review deck...</p>
            </div>
        );
    }

    if (dueCards.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-screen w-full bg-[#131314] text-white p-6">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-bold mb-3">All Caught Up!</h2>
                    <p className="text-slate-400 mb-8 leading-relaxed">
                        You've mastered all your due cards. Your brain is in peak condition! Come back tomorrow for more reviews.
                    </p>
                    <button
                        onClick={() => router.push('/dashboard/tutor')}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-full text-sm font-semibold transition-all"
                    >
                        Back to Tutor
                    </button>
                </div>
            </div>
        );
    }

    if (currentIndex >= dueCards.length) {
        return (
            <div className="flex flex-col items-center justify-center h-screen w-full bg-[#131314] text-white p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-lg bg-white/5 border border-white/10 p-12 rounded-3xl"
                >
                    <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-500">
                        <Trophy className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
                    <p className="text-slate-400 mb-8">You reviewed {sessionStats.reviewed} cards with a {Math.round((sessionStats.correct / (sessionStats.reviewed || 1)) * 100)}% accuracy rate.</p>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                            <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Reviewed</p>
                            <p className="text-2xl font-bold text-white">{sessionStats.reviewed}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                            <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Correct</p>
                            <p className="text-2xl font-bold text-emerald-400">{sessionStats.correct}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard/tutor')}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all"
                    >
                        Return to Dashboard
                    </button>
                </motion.div>
            </div>
        );
    }

    const card = dueCards[currentIndex];

    return (
        <div className="min-h-screen w-full bg-[#131314] text-[#e3e3e3] font-sans p-6 overflow-hidden">
            <header className="max-w-4xl mx-auto flex items-center justify-between mb-12">
                <button onClick={() => router.push('/dashboard/tutor')} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <Brain className="w-4 h-4 text-blue-400" />
                        <span>Session Progress: {currentIndex + 1} / {dueCards.length}</span>
                    </div>
                    <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-blue-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentIndex + 1) / dueCards.length) * 100}%` }}
                        />
                    </div>
                </div>
            </header>

            <main className="max-w-2xl mx-auto flex flex-col items-center justify-center h-[70vh]">
                <motion.div
                    className="w-full aspect-card relative cursor-pointer perspective-1000"
                    onClick={() => setIsFlipped(!isFlipped)}
                >
                    <motion.div
                        className="w-full h-full relative transition-all duration-500 preserve-3d"
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        {}
                        <div className="absolute inset-0 w-full h-full backface-hidden p-12 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-2xl">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-8">Question</span>
                            <h3 className="text-2xl font-medium leading-relaxed">{card.question}</h3>
                            <div className="mt-12 text-slate-500 text-xs italic flex items-center gap-2">
                                <RotateCcw className="w-3 h-3" /> Click to flip
                            </div>
                        </div>
                        {}
                        <div className="absolute inset-0 w-full h-full backface-hidden p-12 rounded-3xl bg-blue-600/10 border border-blue-500/30 backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-2xl transform-[rotateY(180deg)]">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-8">Answer</span>
                            <p className="text-xl leading-relaxed text-slate-200">{card.answer}</p>
                        </div>
                    </motion.div>
                </motion.div>

                <AnimatePresence>
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="mt-12 w-full max-w-md flex flex-col items-center gap-6"
                        >
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">How well did you recall this?</p>
                            <div className="grid grid-cols-5 gap-3 w-full">
                                {[0, 1, 2, 3, 4].map((q) => (
                                    <button
                                        key={q}
                                        onClick={(e) => { e.stopPropagation(); handleRate(q as SRSQuality); }}
                                        className={cn(
                                            "py-3 rounded-xl text-xs font-bold transition-all border",
                                            q === 0 ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20" :
                                                q === 1 ? "bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20" :
                                                    q === 2 ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20" :
                                                        q === 3 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20" :
                                                            "bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                                        )}
                                    >
                                        {q === 0 ? "Blackout" : q === 1 ? "Hard" : q === 2 ? "Medium" : q === 3 ? "Easy" : "Perfect"}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
