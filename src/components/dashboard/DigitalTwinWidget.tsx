'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Brain, Target, Zap, AlertTriangle } from 'lucide-react'

export function DigitalTwinWidget({ data }: { data: any }) {
  return (
    <Card className="overflow-hidden border-violet-200 dark:border-violet-800">
      <CardHeader className="bg-violet-50 dark:bg-violet-900/20">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Brain className="w-5 h-5 text-violet-600" />
            AI Academic Twin
          </CardTitle>
          <span className="text-[10px] font-bold uppercase bg-violet-100 dark:bg-violet-800 text-violet-600 px-2 py-0.5 rounded">
            Live Sync
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500">Learning Speed</p>
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-yellow-500" />
              <span className="font-bold">{data?.profile?.learning_speed?.toFixed(2) || '1.0'}x</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500">Memory Retention</p>
            <div className="flex items-center gap-2">
              <Target className="w-3 h-3 text-blue-500" />
              <span className="font-bold">{Math.round((data?.profile?.memory_retention_rate || 0) * 100)}%</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-500">Overall Readiness</span>
            <span className="text-violet-600">{Math.round(data?.readiness || 0)}%</span>
          </div>
          <Progress value={data?.readiness || 0} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase text-slate-400">Strengths</p>
            <div className="flex flex-wrap gap-1">
              {data?.strengths?.map((s: any) => (
                <span key={s} className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase text-slate-400">Weaknesses</p>
            <div className="flex flex-wrap gap-1">
              {data?.weaknesses?.map((w: any) => (
                <span key={w} className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded">
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
