/**
 * Sanitizes a post-auth redirect target so it can only point to a relative
 * path on the same origin (prevents open-redirect attacks like `//evil.com`
 * or `/\evil.com`).
 */
export function getSafeRedirectPath(next: string | null | undefined, fallback = '/'): string {
  if (!next) return fallback
  const trimmed = next.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback
  }
  return trimmed
}
