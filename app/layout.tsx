import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { AppShell } from '@/app/components/app-shell'
import { AuthProvider } from './context/AuthContext'
import { QueryProvider } from './providers/QueryProvider'
import { Toaster } from '@/components/ui/toaster'
import { createClient } from '@/lib/supabase/server'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Nutrition Tracker',
  description: 'Track daily calories, protein, carbs, and personalized nutrition goals.'
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let initialUser = null
  try {
    const supabase = createClient()
    const {
      data: { user }
    } = await supabase.auth.getUser()
    initialUser = user
  } catch {
    initialUser = null
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={`${inter.className} min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <QueryProvider>
            <AuthProvider initialUser={initialUser}>
              <AppShell>{children}</AppShell>
              <Toaster />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
