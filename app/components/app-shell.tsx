'use client'

import { usePathname } from 'next/navigation'
import Navbar from '@/app/components/navbar'
import { TargetsModalHost } from '@/app/components/right-panel/bmi-graphic/targets-modal-host'
import { useAuth } from '@/app/context/AuthContext'

const FULL_BLEED_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password']

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user } = useAuth()

  const isAuthRoute = FULL_BLEED_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  )
  const isUnauthenticatedLanding = pathname === '/' && !user

  if (isAuthRoute || isUnauthenticatedLanding) {
    return <main className="min-h-svh">{children}</main>
  }

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <main className="h-full">{children}</main>
      </div>
      {user && pathname !== '/' && <TargetsModalHost />}
    </>
  )
}
