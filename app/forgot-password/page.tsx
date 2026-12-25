'use client'

import { useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { AuthShell } from '@/app/components/auth/AuthShell'
import { getAuthErrorMessage } from '@/lib/auth-errors'

interface ForgotPasswordFormData {
  email: string
}

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordFormData>()

  const onSubmit: SubmitHandler<ForgotPasswordFormData> = async (data) => {
    setIsSubmitting(true)
    setFormError(null)
    setFormSuccess(null)

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`
      const { error } = await supabase.auth.resetPasswordForEmail(data.email.trim(), {
        redirectTo
      })
      if (error) throw error

      setFormSuccess(
        'If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.'
      )
    } catch (error: unknown) {
      setFormError(getAuthErrorMessage(error, 'Unable to send reset email. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Reset password"
      subtitle="Enter your email and we’ll send you a reset link"
      topRightLink={{ href: '/login', label: 'Sign in' }}
      footer={
        <p className="text-center text-sm text-zinc-400">
          Remembered your password?{' '}
          <Link href="/login" className="font-medium text-white transition-colors hover:underline">
            Back to sign in
          </Link>
        </p>
      }>
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {formError}
          </div>
        )}
        {formSuccess && (
          <div
            role="status"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {formSuccess}
          </div>
        )}

        <div>
          <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
            Email address
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            {...register('email', { required: 'Email is required' })}
            className={`w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 ${
              errors.email
                ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                : 'border-white/[0.1] focus:border-emerald-500/70 focus:ring-emerald-500/20'
            } transition-colors`}
            placeholder="you@example.com"
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/40 focus:ring-offset-2 focus:ring-offset-[#0b0b0f] disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
    </AuthShell>
  )
}
