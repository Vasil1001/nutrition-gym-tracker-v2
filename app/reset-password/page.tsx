'use client'

import { useEffect, useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { AuthShell } from '@/app/components/auth/AuthShell'
import { getAuthErrorMessage } from '@/lib/auth-errors'

interface ResetPasswordFormData {
  password: string
  confirmPassword: string
}

export default function ResetPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<ResetPasswordFormData>()

  useEffect(() => {
    let isMounted = true

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const queryParams = new URLSearchParams(window.location.search)
    const errorDescription =
      hashParams.get('error_description') || queryParams.get('error_description')
    const errorCode = hashParams.get('error_code') || queryParams.get('error_code')

    if (errorDescription || errorCode) {
      setFormError(
        errorCode === 'otp_expired'
          ? 'This password reset link is invalid or has expired. Please request a new one.'
          : errorDescription || 'Unable to verify reset link. Please request a new one.'
      )
      setIsReady(true)
      return
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setHasRecoverySession(true)
        setIsReady(true)
      }
    })

    const code = queryParams.get('code')

    const initRecoverySession = async () => {
      try {
        // Fallback if a PKCE reset link lands directly on /reset-password?code=...
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (!isMounted) return
          if (error) {
            setFormError(
              'This password reset link is invalid or has expired. Please request a new one.'
            )
            setIsReady(true)
            return
          }
          window.history.replaceState({}, '', '/reset-password')
        }

        const {
          data: { session }
        } = await supabase.auth.getSession()
        if (!isMounted) return
        if (session) {
          setHasRecoverySession(true)
        }
      } catch {
        // Fall through and render expired state
      } finally {
        if (isMounted) setIsReady(true)
      }
    }

    initRecoverySession()

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const onSubmit: SubmitHandler<ResetPasswordFormData> = async (data) => {
    setIsSubmitting(true)
    setFormError(null)
    setFormSuccess(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password
      })
      if (error) throw error

      setFormSuccess('Password updated successfully! Redirecting to sign in...')
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } catch (error: unknown) {
      setFormError(getAuthErrorMessage(error, 'Failed to update password. Please try again.'))
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Set new password"
      subtitle="Choose a strong new password for your account"
      topRightLink={{ href: '/login', label: 'Sign in' }}
      footer={
        <p className="text-center text-sm text-zinc-400">
          <Link href="/login" className="font-medium text-white transition-colors hover:underline">
            Back to sign in
          </Link>
        </p>
      }>
      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {formError}
        </div>
      )}
      {formSuccess && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {formSuccess}
        </div>
      )}

      {!isReady ? (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Verifying reset link...
        </div>
      ) : !hasRecoverySession ? (
        <div className="space-y-4 text-center">
          {!formError && (
            <p className="text-sm text-zinc-400">
              Your reset link is missing or has expired. Request a new password reset link below.
            </p>
          )}
          <Link
            href="/forgot-password"
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200">
            Request new reset link
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-zinc-300">
              New password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-3.5 pr-11 text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-white/[0.1] focus:border-emerald-500/70 focus:ring-emerald-500/20'
                } transition-colors`}
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 transition-colors hover:text-zinc-200">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="mb-1.5 block text-xs font-medium text-zinc-300">
              Confirm new password
            </label>
            <div className="relative">
              <input
                id="confirm-new-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) => value === getValues('password') || 'Passwords do not match'
                })}
                className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-3.5 pr-11 text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 ${
                  errors.confirmPassword
                    ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-white/[0.1] focus:border-emerald-500/70 focus:ring-emerald-500/20'
                } transition-colors`}
                placeholder="Re-enter your new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 transition-colors hover:text-zinc-200">
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/40 focus:ring-offset-2 focus:ring-offset-[#0b0b0f] disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Updating...' : 'Update password'}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
