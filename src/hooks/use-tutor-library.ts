'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTutorStore } from '@/store/use-tutor-store'
import { db, DocumentMetadata } from '@/lib/db/indexdb'
import { retrieveRelevantContext } from '@/lib/ai/rag-pipeline'
import { ingestFile } from '@/lib/ingestion'
import { orchestrator } from '@/lib/ai/llm-orchestrator'
import { toast } from 'sonner'

interface UseTutorLibraryReturn {
  docs: DocumentMetadata[]
  selectedDocId: number | null
  isUploading: boolean
  uploadStatus: string
  storageUsed: string
  aiReady: boolean
  aiProgress: number
  aiError: string | null
  initializeSystem: () => Promise<void>
  loadDocuments: () => Promise<void>
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
  handleSelectDoc: (id: number | null) => void
  handleNewChat: () => void
  deleteDocument: (docId: number) => Promise<void>
  retryInit: () => void
  retrieveContext: (query: string, docId?: number) => Promise<string>
  openDocumentInNewTab: (docId: number) => Promise<void>
}

export function useTutorLibrary(): UseTutorLibraryReturn {
  const { selectedDocId, setSelectedDocId, selectedCourseId } = useTutorStore()
  const [conversations, setConversations] = useState<Record<string, { role: string, content: string }[]>>({})
  const [docs, setDocs] = useState<DocumentMetadata[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [aiReady, setAiReady] = useState(false)
  const [aiProgress, setAiProgress] = useState(0)
  const [aiError, setAiError] = useState<string | null>(null)
  const [uploadStatus, setUploadStatus] = useState('')
  const [storageUsed, setStorageUsed] = useState('0.00')

  const updateStorageMetric = useCallback(async () => {
    try {
      const chunks = await db.chunks.toArray()
      const estimatedSize = chunks.reduce((acc, chunk) => acc + (chunk.text.length * 2), 0)
      setStorageUsed((estimatedSize / (1024 * 1024)).toFixed(2))
    } catch (e) {
      console.error('Storage calc error:', e)
    }
  }, [])

  const loadDocuments = useCallback(async () => {
    try {
      const allDocs = await db.documents.toArray()
      setDocs(allDocs)
      await updateStorageMetric()
    } catch (e) {
      console.error('Failed to load documents:', e)
    }
  }, [updateStorageMetric])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const initializeSystem = useCallback(async () => {
    try {
      setAiError(null)
      const allDocs = await db.documents.toArray()
      setDocs(allDocs)
      await updateStorageMetric()
      const savedConversations = await db.conversations.toArray()
      if (savedConversations.length > 0) {
        const convMap: Record<string, { role: string, content: string }[]> = {}
        savedConversations.forEach(c => { convMap[c.id] = c.messages; })
        setConversations(prev => ({ ...prev, ...convMap }))
      }
      const { initAI } = await import('@/lib/ai/embeddings')
      await initAI((msg, progress) => { setAiProgress(Math.round(progress)); })
      setAiReady(true)
    } catch (e: any) {
      setAiError(e.message || 'Failed to initialize AI engine')
    }
  }, [updateStorageMetric])

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    setUploadStatus('Preparing AI Engine...')
    try {
      const { initAI } = await import('@/lib/ai/embeddings')
      await initAI((msg, progress) => { setUploadStatus(`${msg}... ${Math.round(progress)}%`); })

      
      const result = await ingestFile(file, {
        onProgress: (p) => setUploadStatus(`${p.message} ${p.percent}%`),
      }, { storeLocally: true });

      const updatedDocs = await db.documents.toArray()
      setDocs(updatedDocs)
      await updateStorageMetric()
      toast.success(`PDF processed successfully! Document ID: ${result.docId} (${result.chunkCount} chunks)`)
    } catch (error: any) {
      toast.error(`Upload Error: ${error.message}`)
    } finally {
      setIsUploading(false)
      setUploadStatus('')
      e.target.value = ''
    }
  }, [updateStorageMetric])

  const handleSelectDoc = useCallback((id: number | null) => {
    setSelectedDocId(id)
  }, [setSelectedDocId])

  const handleNewChat = useCallback(() => {
    const convId = selectedDocId !== null ? String(selectedDocId) : 'general'
    const newMessages: any[] = []
    setConversations(prev => ({ ...prev, [convId]: newMessages }))
    
    db.conversations.put({ id: convId, messages: newMessages, updatedAt: Date.now() })
    setSelectedDocId(null)
  }, [selectedDocId, setSelectedDocId])

  const retryInit = useCallback(() => {
    setAiError(null)
    setAiProgress(0)
    setAiReady(false)
    initializeSystem()
  }, [initializeSystem])

  const retrieveContext = useCallback(async (query: string, docId?: number) => {
    return retrieveRelevantContext(query, docId)
  }, [])

  const deleteDocument = useCallback(async (docId: number) => {
    try {
      await db.documents.delete(docId)
      await db.chunks.where('docId').equals(docId).delete()
      await db.files.where('docId').equals(docId).delete()
      await loadDocuments()
      toast.success('Document deleted')
    } catch (e) {
      console.error('Failed to delete document:', e)
      toast.error('Failed to delete document')
    }
  }, [loadDocuments])

  const openDocumentInNewTab = useCallback(async (docId: number) => {
    try {
      const storedFile = await db.files.where('docId').equals(docId).first()
      if (!storedFile?.blob) {
        toast.error('PDF file not found. Re-upload it to view.')
        return
      }
      const url = URL.createObjectURL(storedFile.blob)
      const newWindow = window.open(url, '_blank')
      if (!newWindow) {
        
        URL.revokeObjectURL(url)
        toast.error('Please allow pop-ups to open the PDF.')
        return
      }
      
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (e) {
      console.error('Failed to open document:', e)
      toast.error('Failed to open document')
    }
  }, [])

  useEffect(() => {
    initializeSystem()
  }, [initializeSystem])

  return {
    docs,
    selectedDocId,
    isUploading,
    uploadStatus,
    storageUsed,
    aiReady,
    aiProgress,
    aiError,
    initializeSystem,
    loadDocuments,
    handleFileUpload,
    handleSelectDoc,
    handleNewChat,
    deleteDocument,
    retryInit,
    retrieveContext,
    openDocumentInNewTab,
  }
}