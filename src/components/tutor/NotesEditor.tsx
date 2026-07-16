"use client";
import React, { useState, useEffect, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion } from "framer-motion";
import { Save, FileText, Plus, Trash2 } from "lucide-react";
import { db, Note } from "@/lib/db/indexdb";
import { cn } from "@/lib/utils";

interface NotesEditorProps {
    docId: number | null;
    courseId: number | null;
    onSave?: () => void;
}

export interface NotesEditorRef {
    appendText: (text: string) => Promise<void>;
}

const NotesEditor = forwardRef<NotesEditorRef, NotesEditorProps>(({ docId, courseId, onSave }, ref) => {
    const [note, setNote] = useState<Note | null>(null);
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadNote();
    }, [docId, courseId]);

    async function loadNote() {
        if (!courseId) return;

        let foundNote = await db.notes.where({ docId }).first();

        if (!foundNote && docId === null) {
            foundNote = await db.notes.where({ courseId }).first();
        }

        if (foundNote) {
            setNote(foundNote);
            setContent(foundNote.content);
        } else {
            setNote(null);
            setContent("");
        }
    }

    const debouncedSave = useCallback(
        async (text: string) => {
            if (!courseId) return;
            setIsSaving(true);

            const noteData: any = {
                docId,
                courseId,
                content: text,
                updatedAt: Date.now()
            };

            if (note) {
                await db.notes.update(note.id!, noteData);
            } else {
                const id = await db.notes.add(noteData);
                setNote({ ...noteData, id });
            }

            if (onSave) onSave();
            setIsSaving(false);
        },
        [courseId, docId, note, onSave]
    );

    useImperativeHandle(ref, () => ({
        appendText: async (text: string) => {
            const newContent = content + (content ? "\n\n" : "") + text;
            setContent(newContent);
            await debouncedSave(newContent);
        }
    }));

    useEffect(() => {
        const timer = setTimeout(() => {
            if (content !== note?.content) {
                debouncedSave(content);
            }
        }, 1000);
        return () => clearTimeout(timer);
    }, [content]);

    async function clearNotes() {
        if (confirm("Clear all notes for this context?")) {
            setContent("");
            await debouncedSave("");
        }
    }

    return (
        <div className="flex flex-col h-full bg-[#1e1f20]/50 backdrop-blur-xl border-l border-white/10">
            <div className="p-4 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Study Notes</span>
                </div>
                <div className="flex items-center gap-3">
                    {isSaving && (
                        <span className="text-[10px] text-blue-400 animate-pulse font-mono">Saving...</span>
                    )}
                    <button
                        onClick={clearNotes}
                        className="p-1.5 rounded-md hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
                        title="Clear Notes"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                {!courseId ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-4">
                        <BookOpen className="w-8 h-8 mb-3 opacity-20" />
                        <p className="text-sm">Please select a course to enable smart notes.</p>
                    </div>
                ) : (
                    <textarea
                        className="w-full h-full bg-transparent outline-none text-slate-200 text-sm leading-relaxed resize-none placeholder:text-slate-600"
                        placeholder="Start typing your insights here, or save items from the AI chat..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                )}
            </div>
        </div>
    );
});

NotesEditor.displayName = "NotesEditor";

function BookOpen(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" />
}

export default NotesEditor;