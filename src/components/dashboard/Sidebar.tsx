'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  BrainCircuit,
  FileQuestion,
  Calendar,
  BarChart3,
  Search,
  Settings,
  LogOut,
  Users,
  GraduationCap,
  Plus,
  Upload,
  BookOpen,
  Trash2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useTutorStore } from '@/store/use-tutor-store'
import { useTutorLibrary } from '@/hooks/use-tutor-library'

const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Tutor', href: '/tutor', icon: MessageSquare },
  { label: 'Documents', href: '/documents', icon: FileText },
  { label: 'Flashcards', href: '/flashcards', icon: BrainCircuit },
  { label: 'Quizzes', href: '/quizzes', icon: FileQuestion },
  { label: 'Study Plan', href: '/study-plan', icon: Calendar },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Research', href: '/research', icon: Search },
  { label: 'Study Rooms', href: '/study-rooms', icon: Users },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { selectedDocId, setSelectedDocId } = useTutorStore()
  const { docs, isUploading, uploadStatus, storageUsed, loadDocuments, handleFileUpload, deleteDocument, openDocumentInNewTab } = useTutorLibrary()
  const [isLibraryOpen, setIsLibraryOpen] = useState(true)
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null)

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const triggerFileUpload = () => {
    fileInputRef?.click()
  }

  const handleDeleteDoc = (e: React.MouseEvent, docId: number) => {
    e.stopPropagation()
    deleteDocument(docId)
    if (selectedDocId === docId) {
      setSelectedDocId(null)
    }
  }

  return (
    <aside className="w-64 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white font-bold">
          A
        </div>
        <span className="font-bold text-xl tracking-tight">AuraLearn</span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}

        {}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setIsLibraryOpen(!isLibraryOpen)}
            className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>My Library</span>
            </div>
            {isLibraryOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {isLibraryOpen && (
            <div className="mt-2 space-y-2">
              {}
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf"
                  ref={setFileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  id="pdf-upload"
                  disabled={isUploading}
                />
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 text-sm px-3 py-2"
                  onClick={triggerFileUpload}
                  disabled={isUploading}
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload PDF</span>
                </Button>
              </div>

              {}
              {isUploading && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-300">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full bg-blue-500 animate-spin" />
                    <span className="truncate text-xs">{uploadStatus || 'Processing...'}</span>
                  </div>
                  <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-pulse" style={{ width: '50%' }} />
                  </div>
                </div>
              )}

              {}
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-1">
                Your Documents
              </p>

              {docs.length === 0 && !isUploading && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400 text-center italic">
                  No documents uploaded yet
                </div>
              )}

              <div className="space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
                {docs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id || null)}
                    className={cn(
                      'p-2 rounded-lg transition-all cursor-pointer group flex items-center gap-2 text-sm',
                      selectedDocId === doc.id
                        ? 'bg-violet-100 dark:bg-violet-900/30 border border-violet-500/30 text-violet-700 dark:text-violet-400'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    )}
                  >
                    <FileText className={cn('w-4 h-4 shrink-0', selectedDocId === doc.id ? 'text-violet-500' : 'text-slate-500')} />
                    <div className="flex-1 overflow-hidden">
                      <span className="truncate block">{doc.name}</span>
                      {doc.courseId && (
                        <span className="text-[9px] text-violet-400/60 uppercase font-bold tracking-tighter">
                          Course: {doc.courseId}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500 hover:bg-blue-500/10"
                        onClick={(e) => { e.stopPropagation(); openDocumentInNewTab(doc.id!); }}
                        aria-label="Open PDF in new tab"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:bg-red-500/10"
                        onClick={(e) => handleDeleteDoc(e, doc.id!)}
                        aria-label="Delete document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between p-2 text-[10px] text-slate-500 dark:text-slate-400 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex items-center gap-1">
                    <span>Storage</span>
                  </div>
                  <span className="font-mono text-slate-700 dark:text-slate-300">{storageUsed}MB / 500MB</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">User Name</p>
            <p className="text-xs text-slate-500 truncate">Free Tier</p>
          </div>
          <LogOut className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </aside>
  )
}