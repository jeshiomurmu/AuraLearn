import React from 'react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { IdentityProvider } from '@/components/auth/IdentityProvider'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <IdentityProvider>
      <DashboardShell>
        {children}
      </DashboardShell>
    </IdentityProvider>
  )
}
