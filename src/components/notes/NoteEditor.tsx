'use client'

import React, { useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { createClient } from '@/lib/db/supabase-client'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Save, Sparkles, Trash2 } from 'lucide-react'

export function NoteEditor({ noteId }: { noteId?: string }) {
  const supabase = createClient()
  const [isSaving, setIsSaving] = useState(false)
  const [note, setNote] = useState<any>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing your notes...',
      }),
    ],
    onUpdate: ({ editor }) => {
      
    },
  })

  useEffect(() => {
    if (noteId) {
      loadNote()
    }
  }, [noteId])

  async function loadNote() {
    const res = await fetch(`/api/notes/${noteId}`)
    const result = await res.json()
    if (result.data) {
      setNote(result.data)
      editor?.commands.setContent(result.data.content_html || result.data.content || '')
    }
  }

  async function saveNote() {
    if (!editor) return
    setIsSaving(true)
    try {
      const content = editor.getHTML()
      const payload = noteId
        ? { id: noteId, content_html: content, content: editor.getText() }
        : { title: 'Untitled Note', content_html: content, content: editor.getText() }

      const res = await fetch(noteId ? `/api/notes/${noteId}` : '/api/notes', {
        method: noteId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')

      if (!noteId) {
        window.location.href = `/dashboard/notes/${data.data.id}`
      }
      toast.success('Note saved successfully!')
    } catch (error: any) {
      toast.error(error.message || 'An error occurred while saving')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 overflow-hidden">
        <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4">
          <input
            className="bg-transparent text-lg font-bold focus:outline-none"
            value={note?.title || 'Untitled Note'}
            onChange={(e) => setNote({ ...note, title: e.target.value })}
            placeholder="Note Title..."
          />
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (confirm('Delete this note?')) {
                  
                }
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              onClick={saveNote}
              disabled={isSaving}
              className="gap-2"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-8 prose dark:prose-invert max-w-4xl mx-auto w-full">
          <EditorContent editor={editor} className="min-h-full focus:outline-none" />
        </div>
      </div>

      <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider">AI Assistant</h3>
          <Button className="w-full gap-2 justify-start" variant="outline">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Summarize Note
          </Button>
          <Button className="w-full gap-2 justify-start" variant="outline">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Extract Key Concepts
          </Button>
          <Button className="w-full gap-2 justify-start" variant="outline">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Generate Flashcards
          </Button>
        </div>
      </div>
    </div>
  )
}

function Loader2(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" />
}
