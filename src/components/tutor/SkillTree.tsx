"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, KnowledgeNode } from "@/lib/db/indexdb";
import { cn } from "@/lib/utils";
import { Brain, ChevronLeft, Target, Info } from "lucide-react";
import { useRouter } from "next/navigation";

interface NodePos {
    x: number;
    y: number;
}

export default function SkillTree() {
    const router = useRouter();
    const [nodes, setNodes] = useState<KnowledgeNode[]>([]);
    const [positions, setPositions] = useState<Record<string, NodePos>>({});
    const [selectedNode, setSelectedNode] = useState<KnowledgeNode | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadTree();
    }, []);

    async function loadTree() {
        setIsLoading(true);
        try {
            const allNodes = await db.knowledgeMap.toArray();
            setNodes(allNodes);

            
            const initialPos: Record<string, NodePos> = {};
            allNodes.forEach((node, i) => {
                initialPos[node.id] = {
                    x: Math.random() * 800 + 100,
                    y: Math.random() * 600 + 100
                };
            });
            setPositions(initialPos);
        } catch (e) {
            console.error("Error loading skill tree:", e);
        } finally {
            setIsLoading(false);
        }
    }

    
    useEffect(() => {
        if (nodes.length === 0) return;

        const timer = setInterval(() => {
            setPositions(prev => {
                const next = { ...prev };

                nodes.forEach(node => {
                    const pos = next[node.id] || { x: 400, y: 300 };
                    let fx = 0, fy = 0;

                    
                    nodes.forEach(other => {
                        if (other.id === node.id) return;
                        const otherPos = next[other.id] || { x: 400, y: 300 };
                        const dx = pos.x - otherPos.x;
                        const dy = pos.y - otherPos.y;
                        const distSq = dx * dx + dy * dy || 1;
                        if (distSq < 10000) {
                            fx += dx / distSq * 500;
                            fy += dy / distSq * 500;
                        }
                    });

                    
                    node.relatedNodes.forEach(relatedId => {
                        const relatedPos = next[relatedId] || { x: 400, y: 300 };
                        const dx = relatedPos.x - pos.x;
                        const dy = relatedPos.y - pos.y;
                        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                        if (dist > 150) {
                            fx += dx / dist * 0.1;
                            fy += dy / dist * 0.1;
                        }
                    });

                    
                    fx += (400 - pos.x) * 0.01;
                    fy += (300 - pos.y) * 0.01;

                    next[node.id] = {
                        x: pos.x + fx,
                        y: pos.y + fy
                    };
                });

                return next;
            });
        }, 30);

        return () => clearInterval(timer);
    }, [nodes]);

    if (isLoading) {
        return (
            <div className="h-screen w-full bg-[#131314] flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-400 font-medium">Mapping your neural pathways...</p>
            </div>
        );
    }

    return (
        <div className="h-screen w-full bg-[#131314] text-slate-200 overflow-hidden relative font-sans">
            <header className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-10 pointer-events-none">
                <div className="flex items-center gap-4 pointer-events-auto">
                    <button
                        onClick={() => router.push('/tutor')}
                        className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Brain className="w-6 h-6 text-blue-400" />
                            Concept Skill Tree
                        </h1>
                        <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Cognitive Mastery Map</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 pointer-events-auto bg-white/5 backdrop-blur-md p-2 rounded-2xl border border-white/10">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-[10px] font-bold uppercase">Cold</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400">
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        <span className="text-[10px] font-bold uppercase">Warm</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-bold uppercase">Hot</span>
                    </div>
                </div>
            </header>

            <div
                ref={containerRef}
                className="w-full h-full relative cursor-grab active:cursor-grabbing"
                style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0)',
                    backgroundSize: '40px 40px'
                }}
            >
                {nodes.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500">
                        <Brain className="w-16 h-16 opacity-20 mb-4" />
                        <p className="text-lg">No concepts mapped yet.</p>
                        <p className="text-sm italic">Start exploring topics with the AI Tutor to build your tree.</p>
                    </div>
                ) : (
                    <div className="absolute inset-0 overflow-hidden">
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            {nodes.map(node => (
                                node.relatedNodes.map(relatedId => {
                                    const start = positions[node.id];
                                    const end = positions[relatedId];
                                    if (!start || !end) return null;
                                    return (
                                        <line
                                            key={`${node.id}-${relatedId}`}
                                            x1={start.x} y1={start.y}
                                            x2={end.x} y2={end.y}
                                            stroke="rgba(255,255,255,0.1)"
                                            strokeWidth="1.5"
                                        />
                                    );
                                })
                            ))}
                        </svg>

                        {nodes.map((node) => {
                            const pos = positions[node.id] || { x: 400, y: 300 };
                            const color = node.masteryLevel > 70 ? 'bg-emerald-500' : node.masteryLevel > 40 ? 'bg-yellow-500' : 'bg-red-500';

                            return (
                                <motion.div
                                    key={node.id}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                        x: pos.x - 40,
                                        y: pos.y - 40
                                    }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                    whileHover={{ scale: 1.1, zIndex: 10 }}
                                    onClick={() => setSelectedNode(node)}
                                    className={cn(
                                        "absolute w-20 h-20 rounded-full flex items-center justify-center text-center p-2 cursor-pointer transition-all shadow-xl",
                                        "border-2 border-white/20 backdrop-blur-sm",
                                        color,
                                        selectedNode?.id === node.id ? "ring-4 ring-white ring-offset-4 ring-offset-[#131314]" : ""
                                    )}
                                >
                                    <span className="text-[10px] font-bold text-white leading-tight px-1 truncate w-full">
                                        {node.concept}
                                    </span>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {selectedNode && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2 w-96 p-6 rounded-3xl bg-[#1e1f20] border border-white/10 backdrop-blur-2xl shadow-2xl z-20"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className={cn("w-3 h-3 rounded-full", selectedNode.masteryLevel > 70 ? "bg-emerald-500" : selectedNode.masteryLevel > 40 ? "bg-yellow-500" : "bg-red-500")} />
                                <h3 className="text-xl font-bold text-white">{selectedNode.concept}</h3>
                            </div>
                            <button onClick={() => setSelectedNode(null)} className="p-1 rounded-full hover:bg-white/10 text-slate-400 transition-all">✕</button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Target className="w-3 h-3" /> Mastery Level
                                    </span>
                                    <span className="text-xs font-mono text-slate-300">{selectedNode.masteryLevel}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                        className={cn("h-full", selectedNode.masteryLevel > 70 ? "bg-emerald-500" : selectedNode.masteryLevel > 40 ? "bg-yellow-500" : "bg-red-500")}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${selectedNode.masteryLevel}%` }}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                                <Info className="w-4 h-4 text-blue-400" />
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    This concept is connected to {selectedNode.relatedNodes.length} other nodes in your knowledge base.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
