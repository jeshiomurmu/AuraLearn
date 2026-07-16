'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/db/supabase-client'

export default function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [mode, setMode] = useState<'work' | 'break'>('work')

  useEffect(() => {
    let interval: any = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsActive(false)
      
      toast.success(mode === 'work' ? 'Work session complete! Take a break.' : 'Break over! Back to work.')
      setMode(mode === 'work' ? 'break' : 'work')
      setTimeLeft(mode === 'work' ? 5 * 60 : 25 * 60)
    }
    return () => clearInterval(interval)
  }, [isActive, timeLeft, mode])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  return (
    <div className="flex items-center gap-4 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg text-violet-600">
        <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div className="flex-1">
        <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
          {mode === 'work' ? 'Focus Session' : 'Short Break'}
        </p>
        <p className="text-xl font-mono font-bold">{formatTime(timeLeft)}</p>
      </div>
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => {
            setIsActive(false)
            setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60)
          }}
        >
          <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Button>
        <Button
          variant="default"
          size="icon"
          className="h-8 w-8 bg-violet-600 hover:bg-violet-700"
          onClick={() => setIsActive(!isActive)}
        >
          <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912m-7.029-5.912a6 6 0 017.029 5.912m-7.029-5.912a6 6 0 01-7.029-5.912" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
