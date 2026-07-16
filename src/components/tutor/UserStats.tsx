"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame, Star } from "lucide-react";
import { db, UserProfile } from "@/lib/db/indexdb";
import { cn } from "@/lib/utils";

export default function UserStats() {
    const [stats, setStats] = useState<{ streak: number, xp: number } | null>(null);

    useEffect(() => {
        async function loadStats() {
            const profile = await db.userProfile.get('current');
            if (profile) {
                setStats({ streak: profile.streak || 0, xp: profile.xp || 0 });
            } else {
                
                await db.userProfile.put({
                    id: 'current',
                    preferences: { theme: 'dark', language: 'en', difficultyLevel: 'medium' },
                    interests: [],
                    struggleAreas: [],
                    streak: 0,
                    xp: 0,
                    lastStudyDate: 0,
                    updatedAt: Date.now()
                });
            }
        }
        loadStats();
    }, []);

    if (!stats) return <div className="flex items-center gap-4" />;

    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400">
                <Flame className="w-3 h-3" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">{stats.streak} Day Streak</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400">
                <Star className="w-3 h-3" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">{stats.xp} XP</span>
            </div>
        </div>
    );
}
