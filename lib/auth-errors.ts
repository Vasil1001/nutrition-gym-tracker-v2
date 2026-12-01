/**
 * Normalizes Supabase Auth and network errors into user-friendly messages.
 */
export function getAuthErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : ''

  if (!message) return fallback

  const lower = message.toLowerCase()

  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed')) {
    return 'Unable to reach the authentication server. Please check your internet connection or try again shortly.'
  }

  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.'
  }

  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent to your inbox before signing in.'
  }

  if (lower.includes('anonymous sign-ins are disabled')) {
    return 'Guest mode is currently unavailable. Please sign in or create an account.'
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }

  return message
}
