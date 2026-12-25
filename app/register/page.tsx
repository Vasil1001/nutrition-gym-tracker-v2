'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import AuthForm from '@/app/auth/AuthForm'
import { AuthShell } from '@/app/components/auth/AuthShell'
import { getAuthErrorMessage } from '@/lib/auth-errors'

export default function RegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const router = useRouter()

  const handleRegister = async (data: {
    email: string
    password: string
    confirmPassword?: string
  }) => {
    setIsSubmitting(true)
    setServerError(null)
    setSuccessMessage(null)
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      })
      if (signUpError) {
        throw signUpError
      }

      // If email confirmation is disabled, Supabase returns an active session immediately
      if (signUpData.session) {
        router.push('/')
        router.refresh()
        return
      }

      // Neutral message prevents account enumeration while guiding new users to confirm email
      setSuccessMessage(
        'Check your email for a confirmation link to activate your account. If you already have an account, try signing in.'
      )
    } catch (error: unknown) {
      setServerError(getAuthErrorMessage(error, 'Registration failed. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your custom foods, daily targets, and nutrition history"
      topRightLink={{ href: '/login', label: 'Sign in' }}
      initialShowcase="mosaic"
      footer={
        <p className="text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-white transition-colors hover:underline">
            Sign in
          </Link>
        </p>
      }>
      <AuthForm
        onSubmit={handleRegister}
        isSubmitting={isSubmitting}
        submitText="Create account"
        showConfirm
        formError={serverError}
        formSuccess={successMessage}
      />
    </AuthShell>
  )
}
