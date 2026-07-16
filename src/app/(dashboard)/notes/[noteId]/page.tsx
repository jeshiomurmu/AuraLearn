'use client'

import React from 'react'
import { NoteEditor } from '@/components/notes/NoteEditor'

export default function NotePage({ params: { noteId } }: { params: { noteId: string } }) {
  return (
    <div className="h-full">
      <NoteEditor noteId={noteId} />
    </div>
  )
}
