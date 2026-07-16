'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function NotesPage() {
  const supabase = createClient()
  const [notes, setNotes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadNotes()
  }, [])

  async function loadNotes() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) toast.error('Failed to load notes')
    else setNotes(data || [])
    setIsLoading(false)
  }

  async function createNote() {
    try {
      const { data, error } = await supabase
        .from('notes')
        .insert({ title: 'Untitled Note' })
        .select()
        .single()

      if (error) throw error
      toast.success('Note created!')
      loadNotes()
      window.location.href = `/dashboard/notes/${data.id}`
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Smart Notes</h1>
          <p className="text-slate-500">Your a-organized knowledge base with AI capabilities.</p>
        </div>
        <Button onClick={createNote} className="gap-2">
          <Plus className="w-4 h-4" />
          New Note
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))
        ) : notes.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-10 h-10 text-slate-400" />
            </div>
            <div className="max-w-xs">
              <h3 className="text-lg font-medium">No notes yet</h3>
              <p className="text-slate-500">Start capturing your thoughts and AI-summaries.</p>
            </div>
          </div>
        ) : (
          notes.map((note) => (
            <Link key={note.id} href={`/dashboard/notes/${note.id}`}>
              <Card className="group hover:border-violet-400 transition-colors h-full">
                <CardContent className="p-6 space-y-3">
                  <h3 className="font-bold truncate">{note.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-3">
                    {note.content_html ? note.content_html.replace(/<[^>]*>/g, '') : note.content || 'No content yet...'}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">
                      {new Date(note.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
