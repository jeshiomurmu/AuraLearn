'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'

export function QuizEngine({ quiz, onComplete }: { quiz: any; onComplete: (result: any) => void }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<any>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [result, setResult] = useState<any>(null)

  const question = quiz.questions[currentStep]
  const progress = ((currentStep + 1) / quiz.questions.length) * 100

  async function handleNext() {
    if (currentStep < quiz.questions.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      await submitQuiz()
    }
  }

  async function submitQuiz() {
    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Submission failed')

      setResult(data.data)
      setIsFinished(true)
      onComplete(data.data)
    } catch (error: any) {
      toast.error(error.message || 'An error occurred during submission')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 text-center">
        <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Quiz Completed!</h2>
          <p className="text-slate-500 mb-6">You've successfully finished the assessment.</p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 uppercase font-bold">Score</p>
              <p className="text-2xl font-bold">{result?.score || 0}%</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 uppercase font-bold">Status</p>
              <p className="text-2xl font-bold text-green-500">Passed</p>
            </div>
          </div>

          <div className="text-left space-y-4">
            <h3 className="font-semibold">AI Insights & Weak Areas</h3>
            <div className="p-4 bg-violet-50 dark:bg-violet-900/20 rounded-xl border border-violet-100 dark:border-violet-800 text-sm text-violet-700 dark:text-violet-400">
              {result?.ai_feedback || 'The AI is analyzing your performance...'}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-medium text-slate-400">
          <span>Question {currentStep + 1} of {quiz.questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-slate-200 dark:border-slate-800">
          <CardTitle className="text-xl">
            {question?.question_text}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {question?.options?.map((opt: any) => (
              <Button
                key={opt.id}
                variant={answers[question.id] === opt.id ? 'default' : 'outline'}
                className="justify-start h-auto py-3 px-4 text-left"
                onClick={() => setAnswers((prev: any) => ({ ...prev, [question.id]: opt.id }))}
              >
                {opt.text}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button
          variant="ghost"
          disabled={currentStep === 0}
          onClick={() => setCurrentStep(prev => prev - 1)}
        >
          Previous
        </Button>
        <Button
          onClick={handleNext}
          disabled={!answers[question?.id] || isSubmitting}
          className="px-8"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {currentStep === quiz.questions.length - 1 ? 'Submit Quiz' : 'Next Question'}
        </Button>
      </div>
    </div>
  )
}
