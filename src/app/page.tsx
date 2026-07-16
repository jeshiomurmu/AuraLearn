"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-black text-white selection:bg-white selection:text-black">
            {}
            <nav className="flex items-center justify-between px-8 py-6">
                <div className="text-xl font-medium tracking-tighter">AuraLearn</div>
                <Link
                    href="/tutor"
                    className="px-6 py-2 text-sm border border-white/20 rounded-full hover:bg-white hover:text-black transition-all duration-500"
                >
                    Enter Studio →
                </Link>
            </nav>

            {}
            <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-5xl"
                >
                    <h1 className="text l-7xl md:text-[120px] leading-[0.9] tracking-tighter font-normal mb-12">
                        Learning <br />
                        <span className="text-slate-500">Deconstructed.</span>
                    </h1>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-24 text-left border-t border-white/10 pt-12">
                        <div className="space-y-4">
                            <span className="text-xs uppercase tracking-widest text-slate-500">01 / Philosophy</span>
                            <p className="text-lg text-slate-300 font-light leading-relaxed">
                                We believe in Socratic discovery over generative answers. AuraLearn doesn't give you the solution; it builds your capacity to find it.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <span className="text-xs uppercase tracking-widest text-slate-500">02 / Infrastructure</span>
                            <p className="text-lg text-slate-300 font-light leading-relaxed">
                                Local-first inference. Zero servers. Zero tracking. Your knowledge base exists only on your hardware.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <span className="text-xs uppercase tracking-widest text-slate-500">03 / Access</span>
                            <p className="text-lg text-slate-300 font-light leading-relaxed">
                                Bridging the digital divide by optimizing AI for low-resource environments and legacy hardware.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </main>

            <footer className="p-8 text-center text-xs text-slate-600 uppercase tracking-widest">
                © 2026 AuraLearn Studio — Designed for Intellectual Vitality
            </footer>
        </div>
    );
}