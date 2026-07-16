'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileQuestion, Play, Plus } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function QuizzesPage() {
  const supabase = createClient()
  const [quizzes, setQuizzes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadQuizzes()
  }, [])

  async function loadQuizzes() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) toast.error('Failed to load quizzes')
    else setQuizzes(data || [])
    setIsLoading(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assessments</h1>
          <p className="text-slate-500">Test your knowledge and identify weak areas.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Create AI Quiz
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))
        ) : quizzes.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
              <FileQuestion className="w-10 h-10 text-slate-400" />
            </div>
            <div className="max-w-xs">
              <h3 className="text-lg font-medium">No quizzes yet</h3>
              <p className="text-slate-500">Generate an AI quiz from your documents or a specific topic.</p>
            </div>
          </div>
        ) : (
          quizzes.map((quiz) => (
            <Card key={quiz.id} className="group">
              <CardHeader>
                <CardTitle className="truncate">{quiz.title}</CardTitle>
                <CardDescription>{quiz.question_count} questions • {quiz.difficulty}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={`/dashboard/quizzes/${quiz.id}`}>
                  <Button className="w-full gap-2" variant="secondary">
                    <Play className="w-4 h-4" />
                    Start Quiz
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

// function Plus(props: any) {
//   return <svg {...props} xmlns="http:
// }