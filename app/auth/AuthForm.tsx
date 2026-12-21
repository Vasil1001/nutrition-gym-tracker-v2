'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useForm, SubmitHandler } from 'react-hook-form'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

interface AuthFormData {
  email: string
  password: string
  confirmPassword?: string
}

interface FieldError {
  field: 'email' | 'password' | 'confirmPassword'
  message: string
}

interface AuthFormProps {
  onSubmit: (data: AuthFormData) => void | Promise<void>
  isSubmitting: boolean
  submitText: string
  showConfirm?: boolean
  showForgotPassword?: boolean
  fieldError?: FieldError
  formError?: string | null
  formSuccess?: string | null
}

const AuthForm: React.FC<AuthFormProps> = ({
  onSubmit,
  isSubmitting,
  submitText,
  showConfirm = false,
  showForgotPassword = false,
  fieldError,
  formError,
  formSuccess
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<AuthFormData>()

  const internalSubmit: SubmitHandler<AuthFormData> = (data) => {
    onSubmit({
      ...data,
      email: data.email.trim()
    })
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(internalSubmit)}>
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
          {formError}
        </div>
      )}
      {formSuccess && (
        <div
          role="status"
          className="rounded-lg border border-[#84E83B]/30 bg-[#84E83B]/10 px-3.5 py-2.5 text-sm text-[#84E83B]">
          {formSuccess}
        </div>
      )}

      {/* Email */}
      <div>
        <label
          htmlFor="auth-email"
          className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Email address
        </label>
        <input
          id="auth-email"
          type="email"
          autoComplete="email"
          {...register('email', { required: 'Email is required' })}
          className={`w-full rounded-lg border bg-[#0f0f12] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 ${
            errors.email
              ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
              : 'border-white/[0.11] focus:border-[#84E83B]/60 focus:ring-[#84E83B]/20'
          } transition-colors`}
          placeholder="you@example.com"
        />
        {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
        {fieldError?.field === 'email' && (
          <p className="mt-1.5 text-xs text-red-400">{fieldError.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="auth-password"
            className="block font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Password
          </label>
          {showForgotPassword && (
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-zinc-400 transition-colors hover:text-[#84E83B]">
              Forgot password?
            </Link>
          )}
        </div>
        <div className="relative">
          <input
            id="auth-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={showConfirm ? 'new-password' : 'current-password'}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' }
            })}
            className={`w-full rounded-lg border bg-[#0f0f12] py-2.5 pl-3.5 pr-11 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 ${
              errors.password
                ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                : 'border-white/[0.11] focus:border-[#84E83B]/60 focus:ring-[#84E83B]/20'
            } transition-colors`}
            placeholder={showConfirm ? 'At least 6 characters' : 'Enter your password'}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 z-10 flex items-center px-3 text-zinc-500 transition-colors hover:text-zinc-200">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
        )}
        {fieldError?.field === 'password' && (
          <p className="mt-1.5 text-xs text-red-400">{fieldError.message}</p>
        )}
      </div>

      {/* Confirm Password */}
      {showConfirm && (
        <div>
          <label
            htmlFor="auth-confirm-password"
            className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Confirm password
          </label>
          <div className="relative">
            <input
              id="auth-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) => value === getValues('password') || 'Passwords do not match'
              })}
              className={`w-full rounded-lg border bg-[#0f0f12] py-2.5 pl-3.5 pr-11 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-white/[0.11] focus:border-[#84E83B]/60 focus:ring-[#84E83B]/20'
              } transition-colors`}
              placeholder="Re-enter your password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute inset-y-0 right-0 z-10 flex items-center px-3 text-zinc-500 transition-colors hover:text-zinc-200">
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-400">{errors.confirmPassword.message}</p>
          )}
          {fieldError?.field === 'confirmPassword' && (
            <p className="mt-1.5 text-xs text-red-400">{fieldError.message}</p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#84E83B]/40 bg-[#84E83B]/15 px-5 font-mono text-sm font-semibold text-white transition-colors hover:border-[#84E83B]/70 hover:bg-[#84E83B]/25 focus:outline-none focus:ring-2 focus:ring-[#84E83B]/40 focus:ring-offset-2 focus:ring-offset-[#121216] disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin text-[#84E83B]" />}
        <span>{isSubmitting ? 'Processing...' : submitText}</span>
        {!isSubmitting && (
          <span
            aria-hidden="true"
            className="text-[#84E83B] transition-transform duration-150 group-hover:translate-x-0.5">
            →
          </span>
        )}
      </button>
    </form>
  )
}

export default AuthForm
