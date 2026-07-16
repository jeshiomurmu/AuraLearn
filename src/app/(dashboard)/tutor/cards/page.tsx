"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Edit3, Plus, BookOpen, ArrowLeft, Loader2, Save, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { db } from "@/lib/db/indexdb";
import { useTutorStore } from "@/store/use-tutor-store";
import { generateCardsForDocument, saveFlashcards } from "@/lib/ai/flashcard-generator";

export default function CardsPage() {
    const router = useRouter();
    const { selectedDocId } = useTutorStore();
    const [cards, setCards] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [editingCard, setEditingCard] = useState<{ id: number, question: string, answer: string } | null>(null);

    useEffect(() => {
        loadCards();
    }, [selectedDocId]);

    async function loadCards() {
        if (!selectedDocId) return;
        const docCards = await db.flashcards.where("docId").equals(selectedDocId).toArray();
        setCards(docCards);
    }

    async function handleGenerate() {
        if (!selectedDocId) return;
        setIsGenerating(true);
        try {
            const newCards = await generateCardsForDocument(selectedDocId);
            await saveFlashcards(newCards);
            await loadCards();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setIsGenerating(false);
        }
    }

    async function handleUpdateCard(id: number, question: string, answer: string) {
        await db.flashcards.update(id, { question, answer });
        setEditingCard(null);
        await loadCards();
    }

    async function handleDeleteCard(id: number) {
        if (confirm("Delete this flashcard?")) {
            await db.flashcards.delete(id);
            await loadCards();
        }
    }

    if (!selectedDocId) {
        return (
            <div className="flex flex-col items-center justify-center h-screen w-full bg-[#131314] text-white p-4">
                <div className="text-center max-w-md">
                    <BookOpen className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">No Document Selected</h2>
                    <p className="text-slate-400 mb-6">Please select a document from the library to generate or manage flashcards.</p>
                    <button
                        onClick={() => router.push('/dashboard/tutor')}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-full text-sm font-semibold transition-all"
                    >
                        Go to Tutor
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-[#131314] text-[#e3e3e3] font-sans p-6">
            <div className="max-w-5xl mx-auto">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard/tutor')}
                            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Flashcards</h1>
                            <p className="text-xs text-slate-500 uppercase tracking-widest">Document: {selectedDocId}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl text-sm font-semibold transition-all"
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        {isGenerating ? "Generating..." : "AI Generate Cards"}
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                        {cards.length === 0 && !isGenerating && (
                            <div className="col-span-full p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500">
                                <p>No flashcards found for this document. Use the AI generator to create some!</p>
                            </div>
                        )}
                        {cards.map((card) => (
                            <motion.div
                                key={card.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group relative"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">
                                        Next Review: {new Date(card.nextReview).toLocaleDateString()}
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => setEditingCard(card)}
                                            className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCard(card.id)}
                                            className="p-1.5 rounded-md hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase mb-1">Question</p>
                                        <p className="text-sm text-white">{card.question}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase mb-1">Answer</p>
                                        <p className="text-sm text-slate-300">{card.answer}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {}
            <AnimatePresence>
                {editingCard && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-[#1e1f20] border border-white/10 p-6 rounded-3xl max-w-lg w-full relative"
                        >
                            <button
                                onClick={() => setEditingCard(null)}
                                className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <h3 className="text-xl font-bold text-white mb-6">Edit Flashcard</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Question</label>
                                    <textarea
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[25"
                                        value={editingCard.question}
                                        onChange={(e) => setEditingCard({ ...editingCard, question: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Answer</label>
                                    <textarea
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-25"
                                        value={editingCard.answer}
                                        onChange={(e) => setEditingCard({ ...editingCard, answer: e.target.value })}
                                    />
                                </div>
                                <button
                                    onClick={() => handleUpdateCard(editingCard.id, editingCard.question, editingCard.answer)}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" /> Save Changes
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
