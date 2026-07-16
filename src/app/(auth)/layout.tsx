import React from 'react'
import { ThemeProvider } from '@/components/theme-provider'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="auralearn-theme"
    >
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              AuraLearn
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Your Personal AI-Powered Learning Journey
            </p>
          </div>
          {children}
        </div>
      </div>
    </ThemeProvider>
  )
}
