import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const getUserMock = vi.fn()
const createServerClientMock = vi.fn()

vi.mock('@supabase/ssr', () => ({
  createServerClient: (...args: unknown[]) => createServerClientMock(...args)
}))

import { updateSession } from '@/lib/supabase/middleware'
import { middleware } from '@/middleware'

describe('middleware & updateSession', () => {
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
          getUser: async () => {
            const result = await getUserMock(options.cookies)
            return result
          }
        }
      })
    )
  })

  it('allows unauthenticated visitors through /, /login, and /register without redirecting', async () => {
    getUserMock.mockResolvedValue({ data: { user: null } })

    for (const path of ['/', '/login', '/register']) {
      const request = new NextRequest(`http://localhost:3000${path}`)
      const response = await updateSession(request)
      expect(response.status).toBe(200)
      expect(response.headers.get('location')).toBeNull()
    }
  })

  it('redirects unauthenticated visitors from /history and /trends to /login while preserving cookies', async () => {
    getUserMock.mockImplementation(
      async (cookiesApi: {
        setAll: (
          cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>
        ) => void
      }) => {
        cookiesApi.setAll([
          { name: 'sb-cleared', value: '1', options: { path: '/', httpOnly: true } }
        ])
        return { data: { user: null } }
      }
    )

    for (const path of ['/history', '/trends']) {
      const request = new NextRequest(`http://localhost:3000${path}`)
      const response = await updateSession(request)
      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toBe('http://localhost:3000/login')
      expect(response.cookies.get('sb-cleared')?.value).toBe('1')
    }
  })

  it('allows authenticated regular and anonymous guest users through /history and /trends', async () => {
    for (const isAnonymous of [false, true]) {
      getUserMock.mockResolvedValue({
        data: {
          user: {
            id: isAnonymous ? 'guest-1' : 'user-1',
            is_anonymous: isAnonymous
          }
        }
      })

      for (const path of ['/history', '/trends']) {
        const request = new NextRequest(`http://localhost:3000${path}`)
        const response = await updateSession(request)
        expect(response.status).toBe(200)
        expect(response.headers.get('location')).toBeNull()
      }
    }
  })

  it('redirects authenticated non-anonymous users away from /login and /register to / while preserving refreshed cookies', async () => {
    getUserMock.mockImplementation(
      async (cookiesApi: {
        setAll: (
          cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>
        ) => void
      }) => {
        cookiesApi.setAll([
          { name: 'sb-access-token', value: 'refreshed-jwt', options: { path: '/', httpOnly: true } }
        ])
        return {
          data: {
            user: {
              id: 'user-1',
              is_anonymous: false,
              email: 'athlete@example.com'
            }
          }
        }
      }
    )

    for (const path of ['/login', '/register']) {
      const request = new NextRequest(`http://localhost:3000${path}`)
      const response = await middleware(request)
      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toBe('http://localhost:3000/')
      expect(response.cookies.get('sb-access-token')?.value).toBe('refreshed-jwt')
    }
  })

  it('allows authenticated anonymous guest users to visit /register and /login to upgrade', async () => {
    getUserMock.mockResolvedValue({
      data: {
        user: {
          id: 'guest-1',
          is_anonymous: true
        }
      }
    })

    for (const path of ['/register', '/login']) {
      const request = new NextRequest(`http://localhost:3000${path}`)
      const response = await updateSession(request)
      expect(response.status).toBe(200)
      expect(response.headers.get('location')).toBeNull()
    }
  })

  it('strips internal query parameters such as _rsc when redirecting protected or auth routes', async () => {
    getUserMock.mockResolvedValueOnce({ data: { user: null } })
    const rscProtectedReq = new NextRequest('http://localhost:3000/history?_rsc=abc123')
    const protectedRes = await updateSession(rscProtectedReq)
    expect(protectedRes.status).toBe(307)
    expect(protectedRes.headers.get('location')).toBe('http://localhost:3000/login')

    getUserMock.mockResolvedValueOnce({
      data: { user: { id: 'user-1', is_anonymous: false } }
    })
    const rscAuthReq = new NextRequest('http://localhost:3000/login?_rsc=xyz789')
    const authRes = await updateSession(rscAuthReq)
    expect(authRes.status).toBe(307)
    expect(authRes.headers.get('location')).toBe('http://localhost:3000/')
  })

  it('degrades gracefully when supabase.auth.getUser throws an upstream network error', async () => {
    getUserMock.mockRejectedValue(new Error('Upstream 526 timeout'))

    const request = new NextRequest('http://localhost:3000/')
    const response = await updateSession(request)
    expect(response.status).toBe(200)
    expect(response.headers.get('location')).toBeNull()
  })
})
