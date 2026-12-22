'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Play } from 'lucide-react'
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
      subtitle="Sign in to your Gram account"
      topRightLink={{ href: '/register', label: 'Create account' }}
      initialShowcase="cadence"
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
        <div className="relative flex justify-center font-mono text-[10px] uppercase tracking-widest">
          <span className="bg-[#121216] px-3 text-zinc-500">or</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGuestLogin}
        disabled={isGuestLoading || isSubmitting}
        className="group inline-flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-white/[0.12] bg-[#0f0f12] px-3 py-2 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-[#17171d] focus:outline-none focus:ring-2 focus:ring-[#84E83B]/40 disabled:cursor-not-allowed disabled:opacity-60">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#84E83B]/35 bg-[#84E83B]/10">
          {isGuestLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#84E83B]" />
          ) : (
            <Play
              aria-hidden="true"
              className="ml-0.5 h-3 w-3 fill-[#84E83B] text-[#84E83B] transition-transform duration-150 group-hover:scale-110"
            />
          )}
        </span>
        <span className="font-mono text-xs tracking-tight text-zinc-100">
          {isGuestLoading ? 'Launching Live Demo...' : 'Try Live Demo · Guest'}
        </span>
        <span
          aria-hidden="true"
          className="pr-1 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-zinc-200">
          →
        </span>
      </button>
    </AuthShell>
  )
}
