'use client'

import React from 'react'
import { KnowledgeGraph } from '@/components/dashboard/KnowledgeGraph'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function KnowledgeMapPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Graph</h1>
          <p className="text-slate-500">Visualize your learning progress and conceptual connections.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Learning Map</CardTitle>
        </CardHeader>
        <CardContent>
          <KnowledgeGraph />
        </CardContent>
      </Card>
    </div>
  )
}
