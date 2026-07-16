'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Users, MessageSquare, Send, Plus } from 'lucide-react'
import { toast } from 'sonner'

export default function StudyRoomsPage() {
  const supabase = createClient()
  const [rooms, setRooms] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadRooms()
  }, [])

  async function loadRooms() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('study_rooms')
      .select('*')
      .eq('is_active', true)

    if (error) toast.error('Failed to load rooms')
    else setRooms(data || [])
    setIsLoading(false)
  }

  async function createRoom() {
    const name = prompt('Enter room name:')
    if (!name) return

    try {
      const { data, error } = await supabase
        .from('study_rooms')
        .insert({ name })
        .select()
        .single()

      if (error) throw error
      toast.success('Room created!')
      loadRooms()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Rooms</h1>
          <p className="text-slate-500">Collaborate in real-time with other students.</p>
        </div>
        <Button onClick={createRoom} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Room
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))
        ) : rooms.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
              <Users className="w-10 h-10 text-slate-400" />
            </div>
            <div className="max-w-xs">
              <h3 className="text-lg font-medium">No active rooms</h3>
              <p className="text-slate-500">Start a new room or wait for others to join.</p>
            </div>
          </div>
        ) : (
          rooms.map((room) => (
            <Card key={room.id} className="group overflow-hidden">
              <CardHeader>
                <CardTitle className="truncate">{room.name}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Users className="w-3 h-3" />
                  {room.max_members} spots available
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full gap-2" variant="secondary">
                  <MessageSquare className="w-4 h-4" />
                  Join Room
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
