'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { FruitBowlIcon } from '@/components/icons/FruitBowlIcon'
import AuthForm from '@/app/auth/AuthForm'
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
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 px-4 backdrop-blur-lg">
      <div className="flex w-full max-w-3xl rounded-2xl bg-white/80 shadow-xl backdrop-blur-sm xl:h-[750px]">
        {/* Left side - hidden on mobile */}
        <div className="hidden max-w-[250px] items-center justify-center bg-gradient-to-br from-green-400 to-blue-500 p-12 md:flex lg:max-w-xs">
          <div className="space-y-6 text-center text-white">
            <div className="rounded-2xl bg-white/20 p-2 backdrop-blur-sm">
              <div className="mx-auto mb-3 h-24 w-24 rounded-xl border-2 border-dashed bg-white/30 p-5 lg:h-32 lg:w-32">
                <FruitBowlIcon />
              </div>
              <h3 className="mb-2 text-base font-medium tracking-tight">Nutrition</h3>
              <p className="text-xs opacity-90">Start your journey today</p>
            </div>
          </div>
        </div>

        {/* Right side with increased width */}
        <div className="flex flex-1 bg-white p-6 md:p-12">
          <div className="mx-auto flex w-full max-w-lg flex-col">
            <div className="flex-1">
              <div className="mb-6 text-center">
                <h2 className="mb-2 text-4xl font-bold text-gray-900">Sign in</h2>
                <p className="text-gray-600">Welcome back</p>
              </div>
              {/* Use reusable AuthForm without confirm field */}
              <AuthForm
                onSubmit={handleLogin}
                isSubmitting={isSubmitting}
                submitText="Sign In"
                formError={serverError}
              />
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-4 text-gray-500">OR</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGuestLogin}
                disabled={isGuestLoading}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-all hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                {isGuestLoading ? 'Loading...' : 'Continue as Guest'}
              </button>
            </div>
            <div className="mt-6 flex flex-col gap-2 pb-6 text-center">
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900">
                Forgot your password?
              </Link>
              <Link
                href="/register"
                className="text-sm font-medium text-green-600 transition-colors hover:text-green-800">
                Need an account? Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
