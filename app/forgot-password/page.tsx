'use client'

import { useState } from 'react'
import { useForm, SubmitHandler } from 'react-hook-form'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import { FruitBowlIcon } from '@/components/icons/FruitBowlIcon'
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
      const redirectTo = `${window.location.origin}/reset-password`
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
              <p className="text-xs opacity-90">Reset your password</p>
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-1 bg-white p-6 md:p-12">
          <div className="mx-auto flex w-full max-w-lg flex-col justify-between">
            <div>
              <div className="mb-6 text-center">
                <h2 className="mb-2 text-3xl font-bold text-gray-900">Forgot password</h2>
                <p className="text-gray-600">Enter your email to receive a reset link</p>
              </div>

              <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                {formError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                    {formSuccess}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="forgot-email"
                    className="mb-1.5 block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className={`w-full rounded-lg border bg-zinc-50 px-3.5 py-2.5 text-gray-800 ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    } transition-all placeholder:text-sm focus:border-green-500 focus:ring-2 focus:ring-green-500`}
                    placeholder="name@company.com"
                  />
                  {errors.email && (
                    <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-green-600 px-4 py-2.5 font-medium text-white transition-all hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  {isSubmitting ? 'Sending...' : 'Send reset link'}
                </button>
              </form>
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
