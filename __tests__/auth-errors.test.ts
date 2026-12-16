import { describe, expect, it } from 'vitest'
import { getAuthErrorMessage } from '@/lib/auth-errors'

describe('getAuthErrorMessage', () => {
  it('maps network errors to an actionable connectivity message', () => {
    expect(getAuthErrorMessage(new Error('Failed to fetch'))).toContain(
      'Unable to reach the authentication server'
    )
    expect(getAuthErrorMessage({ message: 'TypeError: Load failed' })).toContain(
      'Unable to reach the authentication server'
    )
    expect(getAuthErrorMessage(new Error('NetworkError when attempting to fetch'))).toContain(
      'Unable to reach the authentication server'
    )
  })

  it('maps known Supabase auth errors cleanly', () => {
    expect(getAuthErrorMessage(new Error('Invalid login credentials'))).toBe(
      'Invalid email or password. Please check your credentials and try again.'
    )
    expect(getAuthErrorMessage(new Error('Email not confirmed'))).toContain(
      'confirm your email address'
    )
    expect(getAuthErrorMessage(new Error('Anonymous sign-ins are disabled'))).toContain(
      'Guest mode is currently unavailable'
    )
    expect(getAuthErrorMessage(new Error('Email rate limit exceeded'))).toContain(
      'Too many attempts'
    )
  })

  it('returns raw message for unknown errors and fallback when message is empty', () => {
    expect(getAuthErrorMessage(new Error('Password is too weak'))).toBe('Password is too weak')
    expect(getAuthErrorMessage(null, 'Custom fallback')).toBe('Custom fallback')
    expect(getAuthErrorMessage({})).toBe('Something went wrong. Please try again.')
  })
})
