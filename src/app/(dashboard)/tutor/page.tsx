"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Plus, BookOpen, Settings, Database, Cpu, User, Loader2, FileText, Lightbulb, Image as ImageIcon, Activity, Mic, Camera, Trophy, Save, Notebook, LayoutGrid, Target, Zap, Globe, BarChart3, Library } from "lucide-react";
import { toast } from "sonner";
import { db, DocumentMetadata } from "@/lib/db/indexdb";
import { retrieveRelevantContext } from "@/lib/ai/rag-pipeline";
import { ingestFile } from "@/lib/ingestion";
import { orchestrator } from "@/lib/ai/llm-orchestrator";
import { useExamStore, ExamState } from "@/store/use-exam-store";
import { useTutorStore } from "@/store/use-tutor-store";
import NotesEditor, { NotesEditorRef } from "@/components/tutor/NotesEditor";
import UserStats from "@/components/tutor/UserStats";
import TutorLibrary from "@/components/tutor/TutorLibrary";
import { cn } from '@/lib/utils';
import { validateFile } from "@/lib/utils/file-validator";

export default function TutorPage() {
  const router = useRouter();
  const {
    state: examState,
    setState: setExamState,
    currentQuestions,
    userAnswers,
    examResults,
    setSelectedTopics,
    selectedTopics
  } = useExamStore();
  const { selectedDocId, setSelectedDocId, selectedCourseId } = useTutorStore();
  const [conversations, setConversations] = useState<Record<string, { role: string, content: string }[]>>({});
  const [input, setInput] = useState("");
  const [docs, setDocs] = useState<DocumentMetadata[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [aiError, setAiError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [storageUsed, setStorageUsed] = useState("0.00");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [visionFile, setVisionFile] = useState<File | null>(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [mastery, setMastery] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const notesEditorRef = useRef<NotesEditorRef>(null);

  const startListening = useCallback(async () => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Your browser does not support speech recognition.");
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
      };

      await navigator.mediaDevices.getUserMedia({ audio: true });
      recognition.start();
    } catch (error: any) {
      console.error("Microphone permission denied:", error);
      alert("Microphone access is required for voice input.");
    }
  }, []);

  const currentConversId = selectedDocId !== null ? String(selectedDocId) : "general";
  const currentMessages = conversations[currentConversId] || [
    { role: "ai", content: "Hello! I am your AuraLearn Tutor. Upload your curriculum materials in the library, and I will help you master them through Socratic questioning. What are we studying today?" }
  ];

  const InteractiveVisual = ({ type, content }: { type: string, content: string }) => {
    const [rotate, setRotate] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setRotate({ x: -y * 20, y: x * 20 });
    };

    const is3D = type.toLowerCase().includes('3d') || type.toLowerCase().includes('model');
    const isMath = type.toLowerCase().includes('math') || type.toLowerCase().includes('physics');
    const isCoding = type.toLowerCase().includes('code') || type.toLowerCase().includes('coding');

    return (
      <div className="my-6 perspective-1000 group" onMouseMove={handleMouseMove}>
        <motion.div
          style={{ rotateX: rotate.x, rotateY: rotate.y }}
          className="relative p-6 rounded-3xl bg-linear-to-br from-blue-600/20 via-blue-900/10 to-black/20 border border-white/10 backdrop-blur-xl transition-transform duration-150 ease-out shadow-2xl"
        >
          <div className="flex items-center gap-2 mb-4 text-blue-400 font-semibold text-[10px] uppercase tracking-widest opacity-80">
            {is3D ? <Cpu className="w-3 h-3" /> : isMath ? <Activity className="w-3 h-3" /> : isCoding ? <Cpu className="w-3 h-3" /> : <Lightbulb className="w-3 h-3" />}
            <span>Interactive Concept: {type}</span>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-black/60 border border-white/5 p-6 text-slate-200 font-mono text-sm shadow-inner">
            <div className="absolute top-0 right-0 p-2 opacity-20">
              <ImageIcon className="w-8 h-8 text-white" />
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed relative z-10">
              {content}
            </pre>
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 italic opacity-60">
            <div className="flex items-center gap-1">
              <ImageIcon className="w-3 h-3" />
              <span>AI-Generated conceptualization</span>
            </div>
            <span>Hover to rotate 3D view</span>
          </div>
        </motion.div>
      </div>
    );
  };

  const renderContent = (content: string) => {
    if (!content) return null;
    const lines = content.split('\\n');
    const bodyText = lines[0].includes('[CITATION') ? lines.slice(1).join('\\n') : content;
    const parts = bodyText.split(/(\[VISUAL:.*?\])/g);

    return parts.map((part, index) => {
      if (part.startsWith('[VISUAL:') && part.endsWith(']')) {
        const match = part.match(/\[VISUAL:\\s*([^,]+),\\s*(.*)\]/);
        if (match) return <InteractiveVisual key={index} type={match[1].trim()} content={match[2].trim()} />;
      }
      return <span key={index}>{part}</span>;
    });
  };

  const MasteryBar = () => (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-64 h-1 bg-slate-800 rounded-full overflow-hidden z-20 border border-white/5">
      <motion.div className="h-full bg-linear-to-r from-blue-500 to-emerald-500" initial={{ width: 0 }} animate={{ width: `${mastery}%` }} />
      <div className="absolute inset-0 flex items-center justify-center text-[8px] uppercase font-bold text-white opacity-60 tracking-widest">
        Mastery: {mastery}%
      </div>
    </div>
  );

  const saveConversation = async (convId: string, messages: { role: string, content: string }[]) => {
    try {
      await db.conversations.put({ id: convId, messages: messages, updatedAt: Date.now() });
    } catch (e) {
      console.error("Failed to save conversation:", e);
    }
  };

  const updateStorageMetric = useCallback(async () => {
    try {
      const chunks = await db.chunks.toArray();
      const estimatedSize = chunks.reduce((acc, chunk) => acc + (chunk.text.length * 2), 0);
      setStorageUsed((estimatedSize / (1024 * 1024)).toFixed(2));
    } catch (e) {
      console.error("Storage calc error:", e);
    }
  }, []);

  async function initializeSystem() {
    try {
      setAiError(null);
      const allDocs = await db.documents.toArray();
      setDocs(allDocs);
      await updateStorageMetric();
      const savedConversations = await db.conversations.toArray();
      if (savedConversations.length > 0) {
        const convMap: Record<string, { role: string, content: string }[]> = {};
        savedConversations.forEach(c => { convMap[c.id] = c.messages; });
        setConversations(prev => ({ ...prev, ...convMap }));
      }
      const { initAI } = await import('@/lib/ai/embeddings');
      await initAI((msg, progress) => { setAiProgress(Math.round(progress)); });
      setAiReady(true);
    } catch (e: any) {
      setAiError(e.message || 'Failed to initialize AI engine');
    }
  }

  useEffect(() => {
    initializeSystem();
  }, []);

  const handleSelectDoc = (id: number | null) => {
    setSelectedDocId(id);
  };

  const retryInit = () => {
    setAiError(null);
    setAiProgress(0);
    setAiReady(false);
    initializeSystem();
  };

  const handleCamera = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setIsCameraOpen(true);
    } catch (error: any) {
      console.error("Camera permission denied:", error);
      alert("Camera access is required to capture images.");
    }
  };

  const captureImage = async (ref: React.RefObject<HTMLVideoElement>) => {
    if (!ref.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = ref.current.videoWidth;
    canvas.height = ref.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(ref.current, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg');
    alert("Image captured! Sending to AI for analysis...");
    setIsCameraOpen(false);
  };

  const handleNewChat = () => {
    
    setSelectedDocId(null);
    setConversations(prev => {
      const next = { ...prev };
      delete next["general"];
      return next;
    });
    db.conversations.delete("general").catch((e) => console.error("Failed to reset chat:", e));
    setInput("");
  };

  const handleSaveToNotes = async (text: string) => {
    if (!notesEditorRef.current) return;
    await notesEditorRef.current.appendText(text);
    setShowNotes(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = await validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setIsUploading(true);
    setUploadStatus("Preparing AI Engine...");
    try {
      const { initAI } = await import('@/lib/ai/embeddings');
      await initAI((msg, progress) => { setUploadStatus(`${msg}... ${Math.round(progress)}%`); });

      
      const result = await ingestFile(file, {
        onProgress: (p) => setUploadStatus(`${p.message} ${p.percent}%`),
      }, { storeLocally: true });

      const updatedDocs = await db.documents.toArray();
      setDocs(updatedDocs);
      await updateStorageMetric();
      toast.success(`PDF processed successfully! Document ID: ${result.docId} (${result.chunkCount} chunks)`);
    } catch (error: any) {
      toast.error(`Upload Error: ${error.message}`);
    } finally {
      setIsUploading(false);
      setUploadStatus("");
      e.target.value = '';
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const textToQuery = overrideInput || input;
    if (!textToQuery.trim()) return;
    const userQuery = textToQuery;
    setInput("");
    const convId = selectedDocId !== null ? String(selectedDocId) : "general";
    setConversations(prev => ({ ...prev, [convId]: [...(prev[convId] || []), { role: "user", content: userQuery }] }));
    setConversations(prev => ({ ...prev, [convId]: [...(prev[convId] || []), { role: "ai", content: "..." }] }));
    setIsThinking(true);
    try {
      const context = selectedDocId ? await retrieveRelevantContext(userQuery, selectedDocId) : "No document selected. Use general knowledge but encourage the user to upload a PDF.";
      const provider = await orchestrator.getActiveProvider();
      let accumulatedText = "";
      const responsePromise = provider.generateResponse(userQuery, context, (token) => {
        accumulatedText += token;
        setConversations(prev => {
          const conv = [...(prev[convId] || [])];
          if (conv.length > 0) { conv[conv.length - 1].content = accumulatedText; }
          return { ...prev, [convId]: conv };
        });
      });
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("AI is taking too long to respond. Please try again")), 15000));
      await Promise.race([responsePromise, timeoutPromise]);
      if (!accumulatedText) throw new Error("The AI returned an empty response. Please try again.");
      const finalConv = [...(conversations[convId] || [])];
      if (finalConv.length > 0) {
        finalConv[finalConv.length - 1].content = accumulatedText;
        saveConversation(convId, finalConv);
      }
    } catch (error: any) {
      console.error("Chat Error:", error);
      setConversations(prev => {
        const conv = [...(prev[convId] || [])];
        if (conv.length > 0) {
          conv[conv.length - 1].content = `❌ Error: ${error.message}. Please check your settings or API key.`;
          saveConversation(convId, conv);
        }
        return { ...prev, [convId]: conv };
      });
    } finally {
      setIsThinking(false);
    }
  };

  if (!aiReady) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-slate-950 text-white">
        {aiError ? (
          <>
            <h2 className="text-2xl font-bold text-red-400">Initialization Failed</h2>
            <p className="text-slate-300 mt-4 text-center max-w-md whitespace-pre-wrap">{aiError}</p>
            <button onClick={retryInit} className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-colors">Retry</button>
          </>
        ) : (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
            <h2 className="text-2xl font-bold">Downloading AI Brain...</h2>
            <p className="text-slate-400 mt-2">This happens only once. Please stay on this page.</p>
            <div className="w-64 h-2 bg-slate-800 rounded-full mt-6 overflow-hidden">
              <motion.div className="h-full bg-blue-500" initial={{ width: 0 }} animate={{ width: `${aiProgress}%` }} />
            </div>
            <p className="mt-2 text-sm font-mono">{aiProgress}% downloaded</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 backdrop-blur-2xl border-t border-white/10 text-slate-900 dark:text-[#e3e3e3] overflow-hidden font-sans relative">
      {}

      <main className="flex-1 flex flex-row relative transition-all duration-300 overflow-hidden">
        <div className="flex-1 flex flex-col relative">
          <button
            onClick={handleNewChat}
            className="absolute top-6 left-6 z-30 flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-500 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-white/10 backdrop-blur-md transition-all active:scale-95"
            title="Start a new chat"
            aria-label="Start a new chat"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>

          {}

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="max-w-3xl mx-auto w-full p-6 space-y-8">
              <AnimatePresence mode="popLayout">
                {currentMessages.map((msg: any, i: number) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    key={i}
                    className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}
                  >
                    <div className={cn(
                      "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed transition-all group relative",
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-tr-none shadow-xl shadow-blue-900/20"
                        : "bg-white dark:bg-white/5 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md",
                      isThinking && msg.role === "ai" && "border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                    )}>
                      {msg.role === 'ai' && (
                        <div className="flex flex-col gap-4">
                          <div className="flex justify-between items-center">
                            {msg.content.includes('[CITATION') && (
                              <div className="text-[10px] uppercase tracking-widest text-blue-400 font-bold border-b border-blue-500/30 pb-2 mb-2 opacity-80">
                                {msg.content.split('\\n')[0]}
                              </div>
                            )}
                            <button
                              onClick={() => handleSaveToNotes(msg.content)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-slate-500 hover:text-blue-400 transition-all"
                              title="Save to Notes"
                            >
                              <Save className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="font-light leading-relaxed">
                            {renderContent(msg.content)}
                          </div>
                        </div>
                      )}
                      {msg.role === 'user' && msg.content}
                    </div>
                  </motion.div>
                ))}
                {isThinking && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
                    <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 italic">Tutor is thinking...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="p-6 relative">
            <div className="max-w-3xl mx-auto w-full flex flex-col items-center gap-4">
              {}
              <div className={cn("relative w-full transition-all duration-300 rounded-full p-1", isInputFocused ? "ring-2 ring-blue-500/50 shadow-2xl shadow-blue-500/10" : "")}>
                <div className="flex items-center bg-slate-100 dark:bg-slate-900/80
 backdrop-blur-xl border border-white/10 rounded-full pl-6 pr-2 py-2 transition-all shadow-2xl">
                  <div className="flex items-center gap-2 mr-2">
                    <button onClick={handleCamera} className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="Upload Image/Vision">
                      <Camera className="w-4 h-4" />
                    </button>
                    <button onClick={startListening} className={cn("p-2 rounded-full transition-all", isListening ? "text-red-500 bg-red-500/20 animate-pulse" : "text-slate-400 hover:text-white hover:bg-white/10")} title="Voice Input">
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                  <input type="text" value={input} onFocus={() => setIsInputFocused(true)} onBlur={() => setIsInputFocused(false)} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder={selectedDocId ? "Ask about the selected document..." : "Ask me anything..."} className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-500 text-sm py-2" />
                  <button onClick={() => handleSend()} disabled={isThinking} className="p-3 bg-blue-600 rounded-full text-white hover:bg-blue-500 transition-all disabled:opacity-50 disabled:grayscale">
                    {isThinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <p className="text-center text-[10px] text-slate-600 mt-2">AuraLearn runs entirely on your device. Your data is never uploaded to any server.</p>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showNotes && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="h-full relative"
            >
              <NotesEditor
                ref={notesEditorRef}
                docId={selectedDocId}
                courseId={selectedCourseId}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isCameraOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-white/10 p-4 rounded-3xl max-w-md w-full relative">
              <button onClick={() => setIsCameraOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all">✕</button>
              <div className="flex flex-col items-center gap-6">
                <h3 className="text-lg font-bold text-white">Capture Image</h3>
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black">
                  <video ref={(el) => { if (el) { navigator.mediaDevices.getUserMedia({ video: true }).then(stream => { el.srcObject = stream; el.play(); }); } }} autoPlay playsInline className="w-full h-full object-cover" />
                </div>
                <button onClick={() => { const video = document.querySelector('video'); if (video) captureImage({ current: video } as any); }} className="w-16 h-16 rounded-full border-4 border-white bg-transparent hover:bg-white/10 transition-all flex items-center justify-center group">
                  <div className="w-12 h-12 rounded-full bg-white group-active:scale-90 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {examState === 'COMPLETED' && examResults && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <div className="bg-slate-900 border border-white/10 p-8 rounded-3xl max-w-2xl w-full text-center space-y-6">
              <h2 className="text-3xl font-bold text-white">Mastery Report</h2>
              <div className="text-6xl font-black text-blue-500">{examResults?.score}%</div>
              <div className="grid grid-cols-2 gap-4 text-left">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-xs font-bold text-emerald-400 uppercase mb-2">Strong Topics</p>
                  <ul className="text-sm text-slate-300 list-disc pl-4">{examResults?.strongTopics.map(t => <li key={t}>{t}</li>)}</ul>
                </div>
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                  <p className="text-xs font-bold text-red-400 uppercase mb-2">Weak Topics</p>
                  <ul className="text-sm text-slate-300 list-disc pl-4">{examResults?.weakTopics.map(t => <li key={t}>{t}</li>)}</ul>
                </div>
              </div>
              <p className="text-sm text-slate-400 italic">{examResults?.analysis}</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setExamState('IDLE')} className="px-6 py-2 rounded-full bg-white/5 hover:bg-white/10 text-sm text-white transition-all border border-white/10">Close</button>
                <button onClick={() => setExamState('CONFIGURING')} className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-sm text-white transition-all">Retake Exam</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
