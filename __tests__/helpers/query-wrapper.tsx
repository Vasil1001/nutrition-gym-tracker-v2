import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { Session, User } from '@supabase/supabase-js'

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity
      },
      mutations: {
        retry: false
      }
    }
  })
}

export function createQueryWrapper(queryClient = createTestQueryClient()) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
  return { Wrapper, queryClient }
}

export function makeMockSession(userId: string, isAnonymous = false): Session {
  return {
    access_token: `token-${userId}`,
    refresh_token: `refresh-${userId}`,
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: userId,
      is_anonymous: isAnonymous,
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: '2026-12-01T00:00:00.000Z'
    } as User
  }
}

