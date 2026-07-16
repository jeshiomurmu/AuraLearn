'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, AlertCircle } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

export function ExamPredictorWidget({ data }: { data: any }) {
  return (
    <Card className="border-indigo-200 dark:border-indigo-800">
      <CardHeader className="bg-indigo-50 dark:bg-indigo-900/20">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          Exam Predictor
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-sm text-slate-500">Predicted Score for <span className="font-bold text-slate-900 dark:text-white">Calculus Final</span></p>
          <div className="text-5xl font-black text-indigo-600">{data?.predictedScore || ' la--'} <span className="text-lg text-slate-400 font-normal">%</span></div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-500">Pass Probability</span>
            <span className="text-indigo-600">{Math.round(data?.probabilityOfPassing * 100 || 0)}%</span>
          </div>
          <Progress value={data?.probabilityOfPassing * 100 || 0} className="h-2" />
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-orange-600">
            <AlertCircle className="w-3 h-3" />
            Critical Weak Areas
          </div>
          <div className="flex flex-wrap gap-2">
            {data?.weakChapters?.map((c: string) => (
              <span key={c} className="text-[10px] bg-white dark:bg-slate-700 px-2 py-1 rounded border border-slate-200 dark:border-slate-600">
                {c}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
