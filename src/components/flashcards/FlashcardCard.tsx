'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function FlashcardCard({
  card,
  onRate,
}: {
  card: any;
  onRate: (quality: number) => void;
}) {
  const [isFlipped, setIsFlipped] = React.useState(false)

  return (
    <div className="flex flex-col items-center justify-center gap-8 w-full max-w-2xl mx-auto p-4">
      <div
        className="relative w-full aspect-3/2 cursor-pointer perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div
          className={cn(
            "w-full h-full transition-all duration-500 preserve-3d",
            isFlipped && "rotate-y-180"
          )}
        >
          {}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl flex items-center justify-center p-12 text-center shadow-xl">
            <h2 className="text-2xl md:text-3xl font-medium leading-relaxed">
              {card.front}
            </h2>
            <div className="absolute bottom-6 right-6 text-xs text-slate-400 font-medium">
              Front
            </div>
          </div>

          {}
          <div
            className="absolute inset-0 w-full h-full backface-hidden bg-violet-600 text-white rounded-3xl flex items-center justify-center p-12 text-center shadow-xl"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div className="text-xl md:text-2xl leading-relaxed">
              {card.back}
            </div>
            <div className="absolute bottom-6 right-6 text-xs text-violet-200 font-medium">
              Back
            </div>
          </div>
        </div>
      </div>

      {isFlipped && (
        <div className="flex flex-wrap justify-center gap-2">
          {[0, 1, 2, 3, 4, 5].map((q) => (
            <Button
              key={q}
              variant="outline"
              className="w-12 h-12 rounded-full font-bold"
              onClick={(e) => {
                e.stopPropagation()
                onRate(q)
              }}
            >
              {q}
            </Button>
          ))}
        </div>
      )}
      {!isFlipped && (
        <p className="text-sm text-slate-500 animate-bounce">
          Click the card to flip
        </p>
      )}
    </div>
  )
}
