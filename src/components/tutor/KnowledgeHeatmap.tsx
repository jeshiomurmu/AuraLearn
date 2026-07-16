"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, KnowledgeNode } from "@/lib/db/indexdb";
import { cn } from "@/lib/utils";

export default function KnowledgeHeatmap() {
    const [nodes, setNodes] = useState<KnowledgeNode[]>([]);
    const [selectedNode, setSelectedNode] = useState<KnowledgeNode | null>(null);

    useEffect(() => {
        loadNodes();
    }, []);

    async function loadNodes() {
        const allNodes = await db.knowledgeMap.toArray();
        setNodes(allNodes);
    }

    return (
        <div className="w-full h-full bg-[#131314] p-6 overflow-hidden relative font-sans text-slate-200">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white">Knowledge Heatmap</h2>
                    <p className="text-slate-500 text-sm">Visualizing your conceptual mastery</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/50" />
                        <span className="text-slate-400">Cold</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                        <span className="text-slate-400">Warm</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                        <span className="text-slate-400">Hot</span>
                    </div>
                </div>
            </div>

            <div className="relative w-full h-[calc(100vh-200px)] bg-white/5 rounded-3xl border border-white/10 overflow-hidden">
                <div className="absolute inset-0 overflow-auto custom-scrollbar p-12 flex items-center justify-center">
                    <div className="relative w-full max-w-4xl aspect-video">
                        {nodes.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-slate-600">
                                <p>No concept data available yet.</p>
                                <p className="text-xs italic">Start chatting with the tutor to build your map.</p>
                            </div>
                        ) : (
                            <div className="relative w-full h-full">
                                {nodes.map((node, i) => {
                                    const x = 20 + Math.random() * 60; 
                                    const y = 20 + Math.random() * 60;
                                    const color = node.masteryLevel > 70 ? 'bg-emerald-500' : node.masteryLevel > 40 ? 'bg-yellow-500' : 'bg-red-500';

                                    return (
                                        <motion.div
                                            key={node.id}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            whileHover={{ scale: 1.1 }}
                                            onClick={() => setSelectedNode(node)}
                                            className={cn(
                                                "absolute cursor-pointer rounded-full p-2 flex items-center justify-center text-white font-bold transition-all shadow-lg shadow-black/50",
                                                color,
                                                selectedNode?.id === node.id ? "ring-4 ring-white ring-offset-2 ring-offset-[#131314]" : ""
                                            )}
                                            style={{
                                                left: `${x}%`,
                                                top: `${y}%`,
                                                width: `${40 + node.masteryLevel / 2}px`,
                                                height: `${40 + node.masteryLevel / 2}px`,
                                                fontSize: '10px'
                                            }}
                                        >
                                            <span className="truncate px-1">{node.concept}</span>
                                        </motion.div>
                                    );
                                })}
                                {}
                                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                                    {nodes.map((node, i) =>
                                        node.relatedNodes.map(relatedId => {
                                            const related = nodes.find(n => n.id === relatedId);
                                            if (!related) return null;
                                            
                                            return null;
                                        })
                                    )}
                                </svg>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {selectedNode && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2 w-80 p-6 rounded-3xl bg-[#1e1f20] border border-white/10 backdrop-blur-xl shadow-2xl"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold text-white">{selectedNode.concept}</h3>
                            <button onClick={() => setSelectedNode(null)} className="p-1 rounded-full hover:bg-white/10 text-slate-400 transition-all">✕</button>
                        </div>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={cn("h-full transition-all duration-500", selectedNode.masteryLevel > 70 ? "bg-emerald-500" : selectedNode.masteryLevel > 40 ? "bg-yellow-500" : "bg-red-500")}
                                    style={{ width: `${selectedNode.masteryLevel}%` }}
                                />
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-300">{selectedNode.masteryLevel}%</span>
                        </div>
                        <p className="text-xs text-slate-500 italic">Last reviewed: {new Date(selectedNode.lastReviewed).toLocaleDateString()}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
