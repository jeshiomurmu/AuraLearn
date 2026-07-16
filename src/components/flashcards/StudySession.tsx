'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { FlashcardCard } from './FlashcardCard'

export function StudySession({ deckId }: { deckId: string }) {
  const [cards, setCards] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    loadCards()
  }, [])

  async function loadCards() {
    setIsLoading(true)
    const res = await fetch(`/api/flashcards/decks/${deckId}`)
    const result = await res.json()
    if (result.data) setCards(result.data)
    setIsLoading(false)
  }

  async function handleRate(quality: number) {
    setIsProcessing(true)
    try {
      const res = await fetch('/api/flashcards/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: cards[currentIndex].id,
          quality,
        }),
      })
      if (!res.ok) throw new Error('Failed to update card')

      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1)
      } else {
        toast.success('Session complete! All cards reviewed.')
        window.location.href = '/dashboard/flashcards'
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred')
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
  if (cards.length === 0) return <div className="text-center py-20">No cards due for review.</div>

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 max-w-4xl mx-auto w-full">
        <Link href="/dashboard/flashcards" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          Back to Decks
        </Link>
        <div className="text-sm font-medium text-slate-500">
          Card {currentIndex + 1} of {cards.length}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        {isProcessing ? (
          <Loader2 className="w-10 h-10 animate-spin text-violet-600" />
        ) : (
          <FlashcardCard
            card={cards[currentIndex]}
            onRate={handleRate}
          />
        )}
      </div>
    </div>
  )
}
