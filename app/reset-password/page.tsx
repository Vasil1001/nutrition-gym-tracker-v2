'use client'

import { useEffect, useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import { FruitBowlIcon } from '@/components/icons/FruitBowlIcon'
import { getAuthErrorMessage } from '@/lib/auth-errors'

interface ResetPasswordFormData {
  password: string
  confirmPassword: string
}

export default function ResetPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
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

    // Surface Supabase hash/query error (e.g. otp_expired) clearly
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

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!isMounted) return
        if (session) {
          setHasRecoverySession(true)
        }
        setIsReady(true)
      })
      .catch(() => {
        if (isMounted) setIsReady(true)
      })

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
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 px-4 backdrop-blur-lg">
      <div className="flex w-full max-w-3xl rounded-2xl bg-white/80 shadow-xl backdrop-blur-sm xl:h-[650px]">
        {/* Left side - hidden on mobile */}
        <div className="hidden max-w-[250px] items-center justify-center bg-gradient-to-br from-green-400 to-blue-500 p-12 md:flex lg:max-w-xs">
          <div className="space-y-6 text-center text-white">
            <div className="rounded-2xl bg-white/20 p-2 backdrop-blur-sm">
              <div className="mx-auto mb-3 h-24 w-24 rounded-xl border-2 border-dashed bg-white/30 p-5 lg:h-32 lg:w-32">
                <FruitBowlIcon />
              </div>
              <h3 className="mb-2 text-base font-medium tracking-tight">Nutrition</h3>
              <p className="text-xs opacity-90">Choose a new password</p>
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-1 bg-white p-6 md:p-12">
          <div className="mx-auto flex w-full max-w-lg flex-col justify-between">
            <div>
              <div className="mb-6 text-center">
                <h2 className="mb-2 text-3xl font-bold text-gray-900">Set new password</h2>
                <p className="text-gray-600">Enter your new password below</p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div
                  role="status"
                  className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  {formSuccess}
                </div>
              )}

              {!isReady ? (
                <p className="text-center text-sm text-gray-500">Verifying reset link...</p>
              ) : !hasRecoverySession ? (
                <div className="space-y-4 text-center">
                  {!formError && (
                    <p className="text-sm text-gray-600">
                      Your reset link is missing or has expired. Request a new password reset link
                      below.
                    </p>
                  )}
                  <Link
                    href="/forgot-password"
                    className="inline-block w-full rounded-lg bg-green-600 px-4 py-2.5 text-center font-medium text-white transition-all hover:bg-green-700">
                    Request new reset link
                  </Link>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                  <div>
                    <label
                      htmlFor="new-password"
                      className="mb-1.5 block text-sm font-medium text-gray-700">
                      New Password
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'Password must be at least 6 characters' }
                      })}
                      className={`w-full rounded-lg border bg-zinc-50 px-3.5 py-2.5 text-gray-800 ${
                        errors.password ? 'border-red-500' : 'border-gray-300'
                      } transition-all placeholder:text-sm focus:border-green-500 focus:ring-2 focus:ring-green-500`}
                      placeholder="6+ characters"
                    />
                    {errors.password && (
                      <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="mb-1.5 block text-sm font-medium text-gray-700">
                      Confirm New Password
                    </label>
                    <input
                      id="confirm-new-password"
                      type="password"
                      {...register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: (value) =>
                          value === getValues('password') || 'Passwords do not match'
                      })}
                      className={`w-full rounded-lg border bg-zinc-50 px-3.5 py-2.5 text-gray-800 ${
                        errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                      } transition-all placeholder:text-sm focus:border-green-500 focus:ring-2 focus:ring-green-500`}
                      placeholder="Confirm your new password"
                    />
                    {errors.confirmPassword && (
                      <p className="mt-2 text-sm text-red-600">{errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-lg bg-green-600 px-4 py-2.5 font-medium text-white transition-all hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    {isSubmitting ? 'Updating...' : 'Update password'}
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="text-sm font-medium text-green-600 transition-colors hover:text-green-800">
                Back to Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
