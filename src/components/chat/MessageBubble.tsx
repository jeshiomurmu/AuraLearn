'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ThumbsUp, ThumbsDown, Bookmark, Volume2 } from 'lucide-react'
import { toast } from 'sonner'

export function MessageBubble({
  message,
  onFeedback,
  onBookmark
}: {
  message: any;
  onFeedback: (type: 'up' | 'down') => void;
  onBookmark: () => void;
}) {
  const isAI = message.role === 'assistant'

  const speak = () => {
    if (!window.speechSynthesis) {
      toast.error('TTS not supported in this browser')
      return
    }

    
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(message.content)
    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className={cn(
      "flex w-full mb-6 gap-4",
      isAI ? "flex-row" : "flex-row-reverse"
    )}>
      <div className={cn(
        "w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold",
        isAI ? "bg-violet-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
      )}>
        {isAI ? 'AI' : 'Me'}
      </div>
      <div className={cn(
        "max-w-[80%] space-y-2",
        isAI ? "text-left" : "text-right"
      )}>
        <div className={cn(
          "p-4 rounded-2xl shadow-sm",
          isAI
            ? "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            : "bg-violet-600 text-white"
        )}>
          <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed">
            {message.content}
          </div>
        </div>

        {isAI && (
          <div className="flex items-center gap-2 ml-2">
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-slate-400 hover:text-slate-600" onClick={() => onFeedback('up')}>
              <ThumbsUp className="w-3 h-3 mr-1" /> Yes
            </Button>
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-slate-400 hover:text-slate-600" onClick={() => onFeedback('down')}>
              <ThumbsDown className="w-3 h-3 mr-1" /> No
            </Button>
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-slate-400 hover:text-slate-600" onClick={onBookmark}>
              <Bookmark className="w-3 h-3 mr-1" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-slate-400 hover:text-slate-600" onClick={speak}>
              <Volume2 className="w-3 h-3 mr-1" /> Listen
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
