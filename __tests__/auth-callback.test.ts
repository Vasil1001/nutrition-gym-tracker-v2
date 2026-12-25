import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const exchangeCodeForSessionMock = vi.fn()
const verifyOtpMock = vi.fn()
const createServerClientMock = vi.fn()

vi.mock('@supabase/ssr', () => ({
  createServerClient: (...args: unknown[]) => createServerClientMock(...args)
}))

import { GET } from '@/app/auth/callback/route'
import { getSafeRedirectPath } from '@/lib/auth-redirect'

describe('getSafeRedirectPath', () => {
  it('allows relative same-origin paths', () => {
    expect(getSafeRedirectPath('/reset-password')).toBe('/reset-password')
    expect(getSafeRedirectPath('/history?tab=recent')).toBe('/history?tab=recent')
    expect(getSafeRedirectPath('/')).toBe('/')
  })

  it('rejects external URLs, protocol-relative URLs, and backslash bypasses', () => {
    expect(getSafeRedirectPath('https://evil.com/phish')).toBe('/')
    expect(getSafeRedirectPath('//evil.com/phish')).toBe('/')
    expect(getSafeRedirectPath('/\\evil.com')).toBe('/')
    expect(getSafeRedirectPath('')).toBe('/')
    expect(getSafeRedirectPath(null)).toBe('/')
  })
})

describe('GET /auth/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'

    createServerClientMock.mockImplementation(
      (
        _url: string,
        _key: string,
        options: {
          cookies: {
            getAll: () => Array<{ name: string; value: string }>
            setAll: (
              cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>
            ) => void
          }
        }
      ) => ({
        auth: {
          exchangeCodeForSession: async (code: string) =>
            exchangeCodeForSessionMock(code, options.cookies),
          verifyOtp: async (params: { token_hash: string; type: string }) =>
            verifyOtpMock(params, options.cookies)
        }
      })
    )
  })

  it('exchanges PKCE code, attaches session cookies, and redirects to next=/reset-password', async () => {
    exchangeCodeForSessionMock.mockImplementation(
      async (
        _code: string,
        cookiesApi: {
          setAll: (
            cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>
          ) => void
        }
      ) => {
        cookiesApi.setAll([
          { name: 'sb-auth-token', value: 'recovery-jwt', options: { path: '/', httpOnly: true } }
        ])
        return { error: null }
      }
    )

    const request = new NextRequest(
      'http://localhost:3000/auth/callback?code=abc-123&next=/reset-password'
    )
    const response = await GET(request)

    expect(exchangeCodeForSessionMock).toHaveBeenCalledWith('abc-123', expect.any(Object))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/reset-password')
    expect(response.cookies.get('sb-auth-token')?.value).toBe('recovery-jwt')
  })

  it('prevents open redirects when next is an external or protocol-relative URL', async () => {
    exchangeCodeForSessionMock.mockResolvedValue({ error: null })

    const request = new NextRequest(
      'http://localhost:3000/auth/callback?code=abc-123&next=//evil.com/steal'
    )
    const response = await GET(request)

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/')
  })

  it('redirects to /reset-password with error params when PKCE exchange fails for password recovery', async () => {
    exchangeCodeForSessionMock.mockResolvedValue({
      error: { message: 'PKCE code verifier not found' }
    })

    const request = new NextRequest(
      'http://localhost:3000/auth/callback?code=bad-code&next=/reset-password'
    )
    const response = await GET(request)

    expect(response.status).toBe(307)
    const location = new URL(response.headers.get('location')!)
    expect(location.pathname).toBe('/reset-password')
    expect(location.searchParams.get('error_code')).toBe('exchange_failed')
    expect(location.searchParams.get('error_description')).toBe('PKCE code verifier not found')
  })

  it('verifies token_hash + type=recovery OTP links and redirects to /reset-password', async () => {
    verifyOtpMock.mockResolvedValue({ error: null })

    const request = new NextRequest(
      'http://localhost:3000/auth/callback?token_hash=hash-xyz&type=recovery&next=/reset-password'
    )
    const response = await GET(request)

    expect(verifyOtpMock).toHaveBeenCalledWith(
      { token_hash: 'hash-xyz', type: 'recovery' },
      expect.any(Object)
    )
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/reset-password')
  })

  it('forwards Supabase error query params to /reset-password when next=/reset-password', async () => {
    const request = new NextRequest(
      'http://localhost:3000/auth/callback?error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&next=/reset-password'
    )
    const response = await GET(request)

    expect(response.status).toBe(307)
    const location = new URL(response.headers.get('location')!)
    expect(location.pathname).toBe('/reset-password')
    expect(location.searchParams.get('error_code')).toBe('otp_expired')
  })

  it('redirects to /login when called without code or token_hash', async () => {
    const request = new NextRequest('http://localhost:3000/auth/callback')
    const response = await GET(request)

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/login')
  })
})
