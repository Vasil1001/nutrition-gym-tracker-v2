import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AuthForm from '@/app/auth/AuthForm'

describe('AuthForm', () => {
  it('validates required fields, minimum password length, and confirmPassword match before submitting', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <AuthForm
        onSubmit={onSubmit}
        isSubmitting={false}
        submitText="Create account"
        showConfirm
      />
    )

    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(screen.getByText('Please confirm your password')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Email address'), 'athlete@example.com')
    await user.type(screen.getByLabelText('Password'), '12345')
    await user.type(screen.getByLabelText('Confirm password'), '12345')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Password must be at least 6 characters')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), 'secret123')
    await user.clear(screen.getByLabelText('Confirm password'))
    await user.type(screen.getByLabelText('Confirm password'), 'different123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('trims email whitespace on valid submit and toggles password visibility', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <AuthForm
        onSubmit={onSubmit}
        isSubmitting={false}
        submitText="Sign In"
        showConfirm
        showForgotPassword
      />
    )

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement
    const confirmInput = screen.getByLabelText('Confirm password') as HTMLInputElement
    expect(passwordInput.type).toBe('password')
    expect(confirmInput.type).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(passwordInput.type).toBe('text')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(passwordInput.type).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Show confirm password' }))
    expect(confirmInput.type).toBe('text')

    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password'
    )

    await user.type(screen.getByLabelText('Email address'), '  user@example.com  ')
    await user.type(passwordInput, 'strongpass')
    await user.type(confirmInput, 'strongpass')
    await user.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'strongpass',
      confirmPassword: 'strongpass'
    })
  })

  it('displays formError, formSuccess, and disabled Processing state while submitting', () => {
    const { rerender } = render(
      <AuthForm
        onSubmit={vi.fn()}
        isSubmitting={true}
        submitText="Sign In"
        formError="Invalid email or password."
      />
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password.')
    const submitBtn = screen.getByRole('button', { name: 'Processing...' })
    expect(submitBtn).toBeDisabled()

    rerender(
      <AuthForm
        onSubmit={vi.fn()}
        isSubmitting={false}
        submitText="Create account"
        formSuccess="Check your email for a confirmation link."
      />
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Check your email for a confirmation link.'
    )
    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled()
  })
})

