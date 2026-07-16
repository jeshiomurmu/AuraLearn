'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BrainCircuit, Plus, Play, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function FlashcardsPage() {
  const supabase = createClient()
  const [decks, setDecks] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deckName, setDeckName] = useState("");

  useEffect(() => {
    loadDecks()
  }, [])

  async function loadDecks() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('flashcard_decks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) toast.error('Failed to load decks')
    else setDecks(data || [])
    setIsLoading(false)
  }

  
  async function handleConfirmCreate() {
    if (!deckName) return;
    try {
      const { error } = await supabase
        .from('flashcard_decks')
        .insert({
          title: deckName,
          created_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success("Deck created!");
      setDeckName("");
      setIsModalOpen(false);
      loadDecks(); 
    } catch (e: any) {
      toast.error(e.message || "Failed to create deck");
    }
  }

  async function deleteDeck(id: string) {
    if (!confirm('Are you sure you want to delete this deck?')) return
    try {
      const res = await fetch(`/api/flashcards/decks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast.success('Deck deleted')
      loadDecks()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Flashcard Decks</h1>
          <p className="text-slate-500">Master your subjects with spaced repetition.</p>
        </div>
        {}
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Create New Deck
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))
        ) : decks.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
              <BrainCircuit className="w-10 h-10 text-slate-400" />
            </div>
            <div className="max-w-xs">
              <h3 className="text-lg font-medium">No decks yet</h3>
              <p className="text-slate-500">Create a deck and add cards to start your spaced repetition journey.</p>
            </div>
          </div>
        ) : (
          decks.map((deck) => (
            <Card key={deck.id} className="group overflow-hidden">
              <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: deck.cover_color || '#6d28d9' }}
                  >
                    <BrainCircuit className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-medium truncate">{deck.title}</p>
                    <p className="text-xs text-slate-400">{deck.card_count || 0} cards</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-red-500"
                    onClick={() => deleteDeck(deck.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <Link href={`/dashboard/flashcards/${deck.id}`}>
                  <Button className="w-full gap-2" variant="secondary">
                    <Play className="w-4 h-4" />
                    Study Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-white/10 w-80">
            <h3 className="text-white mb-4">Enter Deck Name</h3>
            <input
              className="w-full p-2 rounded bg-black border border-white/20 text-white mb-4 outline-none focus:ring-2 focus:ring-violet-500"
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              placeholder="e.g. Organic Chemistry"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmCreate}>Create</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}