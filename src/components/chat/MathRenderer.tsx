'use client'

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { cn } from '@/lib/utils'

export function MathRenderer({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto py-2">{children}</div>
}

export function CodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <div className="my-4 rounded-lg overflow-hidden text-sm">
      <div className="bg-slate-800 px-4 py-1 text-slate-400 text-xs flex justify-between items-center">
        <span>{language}</span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="hover:text-white transition-colors"
        >
          Copy
        </button>
      </div>
      <SyntaxHighlighter
        style={oneDark}
        language={language}
        customStyle={{ margin: 0, padding: '1rem' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}

export function SourceCitation({ source }: { source: string }) {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-[10px] font-bold cursor-help border border-violet-200 dark:border-violet-800 mr-1">
      {source}
    </span>
  )
}
