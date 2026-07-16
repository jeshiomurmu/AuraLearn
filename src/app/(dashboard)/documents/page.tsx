'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { FileText, Upload, Trash2, Loader2, ExternalLink } from 'lucide-react'
import { useTutorLibrary } from '@/hooks/use-tutor-library'

export default function DocumentsPage() {
  const {
    docs,
    isUploading,
    uploadStatus,
    storageUsed,
    handleFileUpload,
    deleteDocument,
    openDocumentInNewTab,
  } = useTutorLibrary()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Library</h1>
          <p className="text-slate-500">
            Study materials are processed on your device and stored locally ({storageUsed} MB used).
          </p>
        </div>
        <div className="flex items-center gap-4">
          <label className="cursor-pointer">
            <div className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-violet-700 transition-colors">
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {isUploading ? 'Processing…' : 'Upload PDF'}
            </div>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isUploading}
            />
          </label>
        </div>
      </div>

      {isUploading && uploadStatus && (
        <div className="flex items-center gap-3 rounded-lg border border-violet-200 dark:border-violet-900/40 bg-violet-50 dark:bg-violet-900/10 px-4 py-3 text-sm text-violet-700 dark:text-violet-300">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span className="truncate">{uploadStatus}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {docs.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-10 h-10 text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-medium">No documents yet</h3>
              <p className="text-slate-500">Upload your first PDF to start learning — it never leaves your device.</p>
            </div>
          </div>
        ) : (
          docs.map((doc) => (
            <Card key={doc.id} className="group overflow-hidden">
              <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center text-violet-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-slate-400">
                      {doc.totalPages ? `${doc.totalPages} page${doc.totalPages > 1 ? 's' : ''}` : 'PDF'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-blue-500"
                    onClick={() => doc.id != null && openDocumentInNewTab(doc.id)}
                    aria-label="Open PDF in new tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-red-500"
                    onClick={() => doc.id != null && deleteDocument(doc.id)}
                    aria-label="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">
                <div className="text-sm text-slate-500 line-clamp-2">
                  {doc.summary || 'No AI summary available yet.'}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-400">
                    {doc.uploadDate ? new Date(doc.uploadDate).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
