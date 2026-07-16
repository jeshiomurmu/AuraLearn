"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen, Trash2, Edit3, ArrowLeft, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { db, Course } from "@/lib/db/indexdb";
import { useTutorStore } from "@/store/use-tutor-store";

export default function CoursesPage() {
    const router = useRouter();
    const { setSelectedCourseId } = useTutorStore();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCourse, setNewCourse] = useState({ name: "", description: "" });

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses() {
        const allCourses = await db.courses.toArray();
        setCourses(allCourses);
    }

    async function handleCreateCourse() {
        if (!newCourse.name) return;
        const id = await db.courses.add({
            ...newCourse,
            createdAt: Date.now()
        });
        setNewCourse({ name: "", description: "" });
        setIsModalOpen(false);
        await loadCourses();
    }

    async function handleDeleteCourse(id: number) {
        if (confirm("Delete this course? All linked documents will remain but become unassigned.")) {
            await db.courses.delete(id);
            
            const docs = await db.documents.where("courseId").equals(id).toArray();
            const updates = docs.map(doc => db.documents.update(doc.id!, { courseId: null }));
            await Promise.all(updates);
            await loadCourses();
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#131314] text-[#e3e3e3] font-sans p-6">
            <div className="max-w-6xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/tutor')}
                            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Course Workspaces</h1>
                            <p className="text-slate-500 text-sm">Organize your learning materials into focused courses.</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all"
                    >
                        <Plus className="w-4 h-4" /> Create Course
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {courses.length === 0 && (
                            <div className="col-span-full p-12 rounded-3xl border border-dashed border-white/10 text-center text-slate-500">
                                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No courses created yet. Start by organizing your materials!</p>
                            </div>
                        )}
                        {courses.map((course) => (
                            <motion.div
                                key={course.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group relative"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 rounded-2xl bg-blue-600/20 text-blue-400">
                                        <BookOpen className="w-6 h-6" />
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleDeleteCourse(course.id!)}
                                            className="p-2 rounded-full hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">{course.name}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
                                    {course.description || "No description provided."}
                                </p>
                                <button
                                    onClick={() => {
                                        setSelectedCourseId(course.id!);
                                        router.push('/tutor');
                                    }}
                                    className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 transition-all uppercase tracking-widest"
                                >
                                    Enter Workspace
                                </button>
                            </motion.div>
                        ))}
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
                                <X className="w-4 h-4" />
                            </button>
                            <h3 className="text-2xl font-bold text-white mb-6">Create New Course</h3>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Course Name</label>
                                    <input
                                        type="text"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="e.g. Organic Chemistry 101"
                                        value={newCourse.name}
                                        onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Description (Optional)</label>
                                    <textarea
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-25"
                                        placeholder="What will you learn in this course?"
                                        value={newCourse.description}
                                        onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                    />
                                </div>
                                <button
                                    onClick={handleCreateCourse}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold transition-all"
                                >
                                    Create Workspace
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
