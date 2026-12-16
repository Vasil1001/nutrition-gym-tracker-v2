'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Session, User } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabaseClient'
import { clearUserClientState } from '@/lib/clear-user-state'

type AuthContextType = {
  session: Session | null
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true
})

export const AuthProvider = ({
  children,
  initialUser = null
}: {
  children: React.ReactNode
  initialUser?: User | null
}) => {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(initialUser)
  const [loading, setLoading] = useState(true)
  const previousUserIdRef = useRef<string | null>(initialUser?.id ?? null)

  useEffect(() => {
    let isMounted = true

    // Get initial session
    supabase.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (!isMounted) return
        if (error) {
          console.error('Error getting session:', error.message)
        }
        const nextUserId = session?.user?.id ?? null
        if (previousUserIdRef.current && nextUserId !== previousUserIdRef.current) {
          clearUserClientState(queryClient)
        }
        previousUserIdRef.current = nextUserId
        setSession(session ?? null)
        setUser(session?.user ?? null)
      })
      .catch((error) => {
        if (!isMounted) return
        console.error('Failed to initialize auth session:', error)
        setSession(null)
        setUser(null)
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    // Listen for auth changes
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return
      const nextUserId = session?.user?.id ?? null
      const prevUserId = previousUserIdRef.current

      if (event === 'SIGNED_OUT' || (prevUserId !== null && nextUserId !== prevUserId)) {
        clearUserClientState(queryClient)
      }

      previousUserIdRef.current = nextUserId
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [queryClient])

  return <AuthContext.Provider value={{ session, user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
