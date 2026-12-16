'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import AuthForm from '@/app/auth/AuthForm'
import { AuthShell } from '@/app/components/auth/AuthShell'
import { getAuthErrorMessage } from '@/lib/auth-errors'

export default function LoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGuestLoading, setIsGuestLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const router = useRouter()

  const handleLogin = async (data: { email: string; password: string }) => {
    setIsSubmitting(true)
    setServerError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password
      })
      if (error) throw error
      router.push('/')
      router.refresh()
    } catch (error: unknown) {
      setServerError(getAuthErrorMessage(error, 'Invalid credentials'))
      setIsSubmitting(false)
    }
  }

  const handleGuestLogin = async () => {
    setIsGuestLoading(true)
    setServerError(null)
    try {
      const { error } = await supabase.auth.signInAnonymously()
      if (error) throw error
      router.push('/')
      router.refresh()
    } catch (error: unknown) {
      setServerError(getAuthErrorMessage(error, 'Guest login failed. Please try again.'))
      setIsGuestLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your Nutrition Tracker account"
      topRightLink={{ href: '/register', label: 'Create account' }}
      footer={
        <p className="text-center text-sm text-zinc-400">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-medium text-white transition-colors hover:underline">
            Create one
          </Link>
        </p>
      }>
      <AuthForm
        onSubmit={handleLogin}
        isSubmitting={isSubmitting}
        submitText="Sign In"
        showForgotPassword
        formError={serverError}
      />

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/[0.08]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider">
          <span className="bg-[#0b0b0f] px-3 text-zinc-500">or</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGuestLogin}
        disabled={isGuestLoading || isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.09] focus:outline-none focus:ring-2 focus:ring-white/30 disabled:cursor-not-allowed disabled:opacity-60">
        {isGuestLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Launching Live Demo...
          </>
        ) : (
          <>
            Try Live Demo (Continue as Guest)
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </AuthShell>
  )
}
