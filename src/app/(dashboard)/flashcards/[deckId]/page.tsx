'use client'

import React from 'react'
import { StudySession } from '@/components/flashcards/StudySession'

export default function StudyPage({ params: { deckId } }: { params: { deckId: string } }) {
  return (
    <div className="h-full">
      <StudySession deckId={deckId} />
    </div>
  )
}
