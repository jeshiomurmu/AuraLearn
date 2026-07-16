'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/db/supabase-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Library, Search, BookOpen, FileSearch } from 'lucide-react'
import { toast } from 'sonner'

export default function ResearchPage() {
  const supabase = createClient()
  const [papers, setPapers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPapers()
  }, [])

  async function loadPapers() {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('research_papers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) toast.error('Failed to load papers')
    else setPapers(data || [])
    setIsLoading(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Hub</h1>
          <p className="text-slate-500">Advanced tools for academic literature analysis and synthesis.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Import Paper (DOI/arXiv)
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold">My Library</h2>
          <div className="grid grid-cols-1 gap-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              ))
            ) : papers.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <Library className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-500">No research papers imported yet.</p>
              </div>
            ) : (
              papers.map(paper => (
                <Card key={paper.id} className="p-4 flex items-center justify-between hover:border-violet-400 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-500">
                      <FileSearch className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-medium truncate">{paper.title}</p>
                      <p className="text-xs text-slate-400">{paper.authors?.join(', ')} • {paper.publication_year}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs">Analyze</Button>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Analysis Tools</h2>
          <Card className="p-4 space-y-3">
            <Button variant="outline" className="w-full gap-2 justify-start">
              <Search className="w-4 h-4 text-violet-600" />
              Identify Research Gaps
            </Button>
            <Button variant="outline" className="w-full gap-2 justify-start">
              <BookOpen className="w-4 h-4 text-violet-600" />
              Literature Review Generator
            </Button>
            <Button variant="outline" className="w-full gap-2 justify-start">
              <FileSearch className="w-4 h-4 text-violet-600" />
              Methodology Critique
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Plus(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" />
}
