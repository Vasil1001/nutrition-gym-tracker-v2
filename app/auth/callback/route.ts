import { createServerClient } from '@supabase/ssr'
import { type EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { getSafeRedirectPath } from '@/lib/auth-redirect'

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email'
])

function buildRedirectWithCookies(
  url: URL,
  cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>
) {
  const response = NextResponse.redirect(url)
  cookiesToSet.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options)
  })
  return response
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const next = getSafeRedirectPath(searchParams.get('next'), '/')
  const errorDestination = next === '/reset-password' ? '/reset-password' : '/login'

  const errorCode = searchParams.get('error_code') || searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (errorCode || errorDescription) {
    const errorUrl = new URL(errorDestination, origin)
    if (errorCode) errorUrl.searchParams.set('error_code', errorCode)
    if (errorDescription) errorUrl.searchParams.set('error_description', errorDescription)
    return NextResponse.redirect(errorUrl)
  }

  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const typeParam = searchParams.get('type')

  const pendingCookies: Array<{
    name: string
    value: string
    options?: Record<string, unknown>
  }> = []

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach((cookie) => pendingCookies.push(cookie))
        }
      }
    }
  )

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return buildRedirectWithCookies(new URL(next, origin), pendingCookies)
    }
    const errorUrl = new URL(errorDestination, origin)
    errorUrl.searchParams.set('error_code', 'exchange_failed')
    errorUrl.searchParams.set('error_description', error.message)
    return buildRedirectWithCookies(errorUrl, pendingCookies)
  }

  if (tokenHash && typeParam && ALLOWED_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam as EmailOtpType
    })
    if (!error) {
      return buildRedirectWithCookies(new URL(next, origin), pendingCookies)
    }
    const errorUrl = new URL(errorDestination, origin)
    errorUrl.searchParams.set('error_code', 'otp_expired')
    errorUrl.searchParams.set('error_description', error.message)
    return buildRedirectWithCookies(errorUrl, pendingCookies)
  }

  return NextResponse.redirect(new URL('/login', origin))
}
