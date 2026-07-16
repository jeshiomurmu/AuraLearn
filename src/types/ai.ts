export type TutorMode = 'tutor' | 'socratic' | 'research' | 'essay' | 'code' | 'math'

export interface ChatMessage {
  id?: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export interface AIResponse {
  text: string
  confidence?: number
  sources?: Array<{
    id: string
    text: string
  }>
  suggestions?: string[]
}

export type PersonaType = 'SOCRATIC' | 'EXPERT' | 'FRIENDLY' | 'EXAMINER' | 'ENCOURAGING';

export interface AIResponse {
  content: string;
  citations?: string[];
  visuals?: any[];
}