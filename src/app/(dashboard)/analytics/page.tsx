'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { SubjectRadar, StudyTrends } from '@/components/analytics/SubjectRadar'
import { Loader2, TrendingUp, Clock, Award } from 'lucide-react'

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<any>(null)
  const [performance, setPerformance] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  async function loadAnalytics() {
    setIsLoading(true)
    try {
      const [ovRes, perfRes] = await Promise.all([
        fetch('/api/analytics/overview'),
        fetch('/api/analytics/performance'),
      ])
      const ovData = await ovRes.json()
      const perfData = await perfRes.json()

      setOverview(ovData.data)
      setPerformance(perfData.data || [])
    } catch (e) {
      console.error('Failed to load analytics')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Analytics</h1>
          <p className="text-slate-500">Track your mastery and learning habits over time.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.stats?.totalMinutes || 0} mins</div>
            <p className="text-xs text-slate-500">+12% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Knowledge XP</CardTitle>
            <Award className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.stats?.totalXP || 0} XP</div>
            <p className="text-xs text-slate-500">+450 XP recently</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Level</CardTitle>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Level {overview?.profile?.level || 1}</div>
            <p className="text-xs text-slate-500">Keep studying to level up!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <CardHeader>
            <CardTitle>Subject Mastery</CardTitle>
            <CardDescription>Proficiency across different disciplines</CardDescription>
          </CardHeader>
          <CardContent>
            <SubjectRadar data={performance.map(p => ({ subject: p.subject_id, level: p.proficiency_level }))} />
          </CardContent>
        </Card>
        <Card className="p-6">
          <CardHeader>
            <CardTitle>Learning Activity</CardTitle>
            <CardDescription>Minutes studied per day</CardDescription>
          </CardHeader>
          <CardContent>
            <StudyTrends data={[]} /> {}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
