'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, BookOpen, FileCheck, Plus } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function TeacherDashboardPage() {
  const supabase = createClient()
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeClasses: 0,
    pendingGrading: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    setIsLoading(true)
    try {
      const { data: classes } = await supabase.from('classes').select('*').eq('teacher_id', (await supabase.auth.getUser()).data.user?.id)
      const { data: submissions } = await supabase.from('submissions').select('*').eq('status', 'submitted')

      setStats({
        totalStudents: classes?.length || 0, 
        activeClasses: classes?.length || 0,
        pendingGrading: submissions?.length || 0,
      })
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teacher Console</h1>
          <p className="text-slate-500">Manage your classes, assignments, and student progress.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Create New Class
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
            <BookOpen className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeClasses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Grading</CardTitle>
            <FileCheck className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingGrading}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>My Classes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded flex items-center justify-center text-violet-600 font-bold text-xs">
                  CS
                </div>
                <span className="font-medium">Intro to Computer Science</span>
              </div>
              <Link href="/teacher/classes/1" className="text-xs text-violet-600 hover:underline">Manage</Link>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center text-blue-600 font-bold text-xs">
                  MA
                </div>
                <span className="font-medium">Advanced Calculus</span>
              </div>
              <Link href="/teacher/classes/2" className="text-xs text-violet-600 hover:underline">Manage</Link>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Grading Queue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-sm">
                  <p className="font-medium">John Doe - Essay 1</p>
                  <p className="text-xs text-slate-400">Submitted 2 days ago</p>
                </div>
                <Button variant="ghost" size="sm" className="text-xs">Grade</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
