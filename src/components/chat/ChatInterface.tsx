'use client'

import React, { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

export function ChatInterface({ conversationId = null }: { conversationId?: string | null }) {
  const supabase = createClient()
  const [messages, setMessages] = useState<any[]>([])
  const [mode, setMode] = useState('tutor')
  const [persona, setPersona] = useState('encouraging')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (conversationId) {
      loadMessages()
    }
  }, [conversationId])

  async function loadMessages() {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })

    if (error) {
      toast.error('Failed to load messages')
      return
    }
    setMessages(data || [])
  }

  async function handleSend(text: string, image?: string) {
    const userMsg = { role: 'user', content: text, timestamp: new Date(), image }
    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)

    try {
      let response
      if (image) {
        const formData = new FormData()
        formData.append('messages', JSON.stringify([...messages, userMsg]))
        formData.append('mode', mode)
        formData.append('persona', persona)
        formData.append('conversationId', conversationId || '')
        formData.append('useRag', 'true')
        formData.append('image', image)

        response = await fetch('/api/ai/chat', {
          method: 'POST',
          body: formData,
        })
      } else {
        response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, userMsg],
            mode,
            persona,
            conversationId,
            useRag: true,
          }),
        })
      }

      if (!response.body) throw new Error('No response body')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      setMessages(prev => [...prev, { role: 'assistant', content: '', timestamp: new Date() }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              assistantText += data.text
              setMessages(prev => {
                const newMessages = [...prev]
                newMessages[newMessages.length - 1].content = assistantText
                return newMessages
              })
            } catch (e) {
              console.error('Error parsing SSE chunk', e)
            }
          }
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred during chat')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <div className="flex-1 flex flex-col h-full">
        <ScrollArea className="flex-1 p-6" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-20 space-y-4">
                <div className="w-16 h-16 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center mx-auto text-violet-600">
                  <span className="text-2xl font-bold">AI</span>
                </div>
                <h3 className="text-xl font-bold">How can I help you learn today?</h3>
                <p className="text-slate-500 max-w-xs mx-auto">
                  Ask me to explain a complex concept, debug your code, or solve a math problem.
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <MessageBubble
                key={i}
                message={msg}
                onFeedback={(f) => console.log('Feedback', f)}
                onBookmark={() => console.log('Bookmark')}
              />
            ))}
            {isLoading && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold">AI</div>
                <Skeleton className="h-12 w-3/4 bg-white dark:bg-slate-900 rounded-2xl" />
              </div>
            )}
          </div>
        </ScrollArea>
        <ChatInput
          onSend={handleSend}
          mode={mode}
          onModeChange={setMode}
          persona={persona}
          onPersonaChange={setPersona}
        />
      </div>
    </div>
  )
}
