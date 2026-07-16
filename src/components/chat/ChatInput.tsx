'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Paperclip, Send, Mic, MicOff } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

declare global {
  interface Window {
    SpeechRecognition?: new () => any
    webkitSpeechRecognition?: new () => any
    recognition?: any
  }
}

export function ChatInput({
  onSend,
  mode,
  onModeChange,
  persona,
  onPersonaChange
}: {
  onSend: (text: string, image?: string) => void;
  mode: string;
  onModeChange: (mode: string) => void;
  persona: string;
  onPersonaChange: (persona: string) => void;
}) {
  const [text, setText] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false)
      
      window.recognition?.stop()
      return
    }

    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setText(transcript)
    }

    
    window.recognition = recognition
    recognition.start()
  }

  const handleSend = () => {
    if (!text.trim() && !selectedImage) return
    onSend(text, selectedImage ?? undefined)
    setText('')
    setSelectedImage(null)
  }

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto flex gap-4 items-end">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <Select value={mode} onValueChange={onModeChange}>
              <SelectTrigger className="w-fit h-8 text-xs">
                <SelectValue placeholder="Tutor Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tutor">Expert Tutor</SelectItem>
                <SelectItem value="socratic">Socratic Mode</SelectItem>
                <SelectItem value="research">Research Assistant</SelectItem>
                <SelectItem value="essay">Essay Coach</SelectItem>
                <SelectItem value="code">Code Debugger</SelectItem>
                <SelectItem value="math">Math Solver</SelectItem>
              </SelectContent>
            </Select>
            <Select value={persona} onValueChange={onPersonaChange}>
              <SelectTrigger className="w-fit h-8 text-xs">
                <SelectValue placeholder="Persona" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="encouraging">Encouraging</SelectItem>
                <SelectItem value="strict">Strict</SelectItem>
                <SelectItem value="expert">Expert</SelectItem>
                <SelectItem value="playful">Playful</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
              Streaming Active
            </span>
          </div>
          <div className="relative flex items-end gap-2">
            <Textarea
              value={text}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Ask me anything... (Shift+Enter for newline)"
              className="min-h-25 max-h-50 resize-none pr-12"
            />
            <div className="absolute bottom-3 right-3 flex gap-2">
              {selectedImage && (
                <div className="absolute bottom-12 right-0 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg">
                  <img src={selectedImage} className="w-20 h-20 object-cover rounded-md" />
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              )}
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setSelectedImage(event.target?.result as string)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                />
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                  <Paperclip className="w-4 h-4" />
                </Button>
              </label>
              <Button
                onClick={toggleListening}
                variant="ghost"
                size="icon"
                className={`h-8 w-8 rounded-full ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : ''}`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button
                onClick={handleSend}
                disabled={!text.trim() && !selectedImage}
                className="h-8 w-8 rounded-full p-0 bg-violet-600 hover:bg-violet-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
