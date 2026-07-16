'use client'

import React, { useState, useEffect } from 'react'
import { QuizEngine } from '@/components/quiz/QuizEngine'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default async function QuizPage({ params: { quizId } }: { params: { quizId: string } }) {
  const [quiz, setQuiz] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadQuiz() {
      try {
        const res = await fetch(`/api/quizzes/${quizId}`)
        const data = await res.json()
        if (data.data) {
          
          
          setQuiz({
            ...data.data,
            questions: [
              { id: '1', question_text: 'What is the primary goal of the Socratic method?', options: [{ id: 'a', text: 'To give direct answers' }, { id: 'b', text: 'To lead students to discover answers' }, { id: 'c', text: 'To lecture students' }], correct_answer: 'b' },
              { id: '2', question_text: 'Which of these is a characteristic of SM-2 algorithm?', options: [{ id: 'a', text: 'Fixed intervals' }, { id: 'b', text: 'Randomized dates' }, { id: 'c', text: 'Adaptive intervals' }], correct_answer: 'c' },
            ]
          })
        }
      } catch (e) {
        toast.error('Failed to load quiz')
      } finally {
        setIsLoading(false)
      }
    }
    loadQuiz()
  }, [quizId])

  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
  if (!quiz) return <div className="text-center py-20">Quiz not found.</div>

  return (
    <div className="h-full">
      <QuizEngine
        quiz={quiz}
        onComplete={(result) => console.log('Quiz result:', result)}
      />
    </div>
  )
}
