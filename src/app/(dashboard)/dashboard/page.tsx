import React from 'react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { DigitalTwinWidget } from '@/components/dashboard/DigitalTwinWidget' 
import { ExamPredictorWidget } from '@/components/dashboard/ExamPredictorWidget'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageSquare, FileText, BrainCircuit, FileQuestion, Zap, Plus } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

const QUICK_ACTIONS = [
  { label: 'Chat with Tutor', href: '/dashboard/tutor', icon: MessageSquare, color: 'bg-violet-100 text-violet-600' },
  { label: 'Study Documents', href: '/dashboard/documents', icon: FileText, color: 'bg-blue-100 text-blue-600' },
  { label: 'Review Flashcards', href: '/dashboard/flashcards', icon: BrainCircuit, color: 'bg-green-100 text-green-600' },
  { label: 'Take a Quiz', href: '/dashboard/quizzes', icon: FileQuestion, color: 'bg-orange-100 text-orange-600' },
]

export default function DashboardPage() {
  
  const twinData = {
    profile: { learning_speed: 1.2, memory_retention_rate: 0.82 },
    strengths: ['Quantum Mechanics', 'Linear Algebra'],
    weaknesses: ['Thermodynamics', 'Complex Analysis'],
    readiness: 78
  }
  const predictorData = {
    predictedScore: 84,
    probabilityOfPassing: 0.92,
    weakChapters: ['Chapter 4: Wave Equations', 'Chapter 7: Fourier Series']
  }

  return (

    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, Scholar!</h1>
          <p className="text-slate-500">Your AI Twin has analyzed your la-t-est progress.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          New Study Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DigitalTwinWidget data={twinData} />
        <ExamPredictorWidget data={predictorData} />
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Today's Focus</CardTitle>
            <CardDescription>AI suggested priority</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800">
              <p className="text-sm font-bold text-violet-700 dark:text-violet-400">Review: Thermodynamics</p>
              <p className="text-xs text-slate-500">You struggled with this in your la-t-est quiz.</p>
            </div>
            <Button variant="outline" className="w-full text-xs">Open Study Plan</Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.href} href={action.href}>
                <Card className="hover:border-violet-400 transition-colors cursor-pointer group">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className={cn('p-3 rounded-xl', action.color)}>
                      <action.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium group-hover:text-violet-600 transition-colors">
                        {action.label}
                      </p>
                      <p className="text-sm text-slate-500">Start your session</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Gamification</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Level 14</span>
                <span className="text-xs text-slate-400">1,240 / 2,000 XP</span>
              </div>
              <Progress value={62} className="h-2" />
              <div className="flex items-center gap-2 text-xs text-green-600 font-bold">
                <Zap className="w-3 h-3" />
                12 Day Streak!
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

  )
}
