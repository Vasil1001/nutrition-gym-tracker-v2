import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { Session, User } from '@supabase/supabase-js'

const getSessionMock = vi.fn()
const onAuthStateChangeMock = vi.fn()
const unsubscribeMock = vi.fn()

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => getSessionMock(...args),
      onAuthStateChange: (...args: unknown[]) => onAuthStateChangeMock(...args)
    }
  }
}))

import { AuthProvider, useAuth } from '@/app/context/AuthContext'
import { clearUserClientState } from '@/lib/clear-user-state'
import {
  calculateTotalNutrition,
  defaultFoods,
  formatNutritionValue,
  isProteinTargetHit
} from '@/lib/foods'
import { queryKeys } from '@/lib/query-keys'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'

function makeSession(userId: string, isAnonymous = false): Session {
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
      created_at: new Date().toISOString()
    } as User
  }
}

function AuthConsumer() {
  const { user, session, loading } = useAuth()
  return (
    <div>
      <span data-testid="auth-loading">{String(loading)}</span>
      <span data-testid="auth-user">{user?.id ?? 'none'}</span>
      <span data-testid="auth-session">{session?.user?.id ?? 'none'}</span>
    </div>
  )
}

describe('session isolation, stores, queryKeys & foods helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useFoodSelectionStore.setState({ foodCounts: {}, hasHydrated: false })
    useTargetsModalStore.setState({ isOpen: false })
  })

  it('clearUserClientState clears TanStack Query cache, Zustand selection, persisted storage, and legacy keys', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKeys.foods('user-a'), [{ name: 'Eggs' }])
    queryClient.setQueryData(queryKeys.foodSummaries('user-a'), [{ id: 's1' }])
    queryClient.setQueryData(queryKeys.userTargets('user-a'), { hasSavedTargets: true })
    queryClient.setQueryData(queryKeys.meals('user-a'), { meals: [], tableMissing: false })

    useFoodSelectionStore.getState().setFoodCounts({ '1': 2, '2': 1 })
    localStorage.setItem('food-selection-storage', JSON.stringify({ state: { foodCounts: { '2': 1 } } }))
    for (const legacyKey of ['foodCounts', 'nutritionTargets', 'bmiData', 'bmiFormData']) {
      localStorage.setItem(legacyKey, 'legacy-value')
    }

    clearUserClientState(queryClient)

    expect(queryClient.getQueryData(queryKeys.foods('user-a'))).toBeUndefined()
    expect(queryClient.getQueryData(queryKeys.foodSummaries('user-a'))).toBeUndefined()
    expect(queryClient.getQueryData(queryKeys.userTargets('user-a'))).toBeUndefined()
    expect(queryClient.getQueryData(queryKeys.meals('user-a'))).toBeUndefined()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
    expect(localStorage.getItem('food-selection-storage')).toBeNull()
    for (const legacyKey of ['foodCounts', 'nutritionTargets', 'bmiData', 'bmiFormData']) {
      expect(localStorage.getItem(legacyKey)).toBeNull()
    }
  })

  it('AuthProvider hydrates initialUser, preserves state on token refresh, and flushes state on user switch or sign-out', async () => {
    let authCallback: ((event: string, session: Session | null) => void) | null = null
    onAuthStateChangeMock.mockImplementation((cb: (event: string, session: Session | null) => void) => {
      authCallback = cb
      return { data: { subscription: { unsubscribe: unsubscribeMock } } }
    })

    const sessionA = makeSession('user-a')
    const sessionB = makeSession('user-b')
    getSessionMock.mockResolvedValue({ data: { session: sessionA }, error: null })

    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKeys.foods('user-a'), [{ name: 'Chicken Breast' }])
    useFoodSelectionStore.getState().setFoodCounts({ 'Chicken Breast': 2 })

    const { unmount } = render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialUser={sessionA.user}>
          <AuthConsumer />
        </AuthProvider>
      </QueryClientProvider>
    )

    expect(screen.getByTestId('auth-user')).toHaveTextContent('user-a')

    await waitFor(() => {
      expect(screen.getByTestId('auth-loading')).toHaveTextContent('false')
    })
    expect(screen.getByTestId('auth-session')).toHaveTextContent('user-a')

    // Same user token refresh preserves cache and food selection
    act(() => {
      authCallback?.('TOKEN_REFRESHED', sessionA)
    })
    expect(queryClient.getQueryData(queryKeys.foods('user-a'))).toBeDefined()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ 'Chicken Breast': 2 })

    // Switching to another user flushes state
    act(() => {
      authCallback?.('SIGNED_IN', sessionB)
    })
    expect(screen.getByTestId('auth-user')).toHaveTextContent('user-b')
    expect(queryClient.getQueryData(queryKeys.foods('user-a'))).toBeUndefined()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})

    // Repopulate and test SIGNED_OUT
    queryClient.setQueryData(queryKeys.foods('user-b'), [{ name: 'Salmon' }])
    useFoodSelectionStore.getState().setFoodCounts({ Salmon: 1 })
    act(() => {
      authCallback?.('SIGNED_OUT', null)
    })
    expect(screen.getByTestId('auth-user')).toHaveTextContent('none')
    expect(queryClient.getQueryData(queryKeys.foods('user-b'))).toBeUndefined()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})

    unmount()
    expect(unsubscribeMock).toHaveBeenCalledTimes(1)
  })

  it('AuthProvider clears stale client state if initial getSession user differs from SSR initialUser', async () => {
    onAuthStateChangeMock.mockReturnValue({ data: { subscription: { unsubscribe: unsubscribeMock } } })
    const initialUser = makeSession('user-ssr').user
    const sessionDifferent = makeSession('user-client')
    getSessionMock.mockResolvedValue({ data: { session: sessionDifferent }, error: null })

    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKeys.foods('user-ssr'), [{ name: 'Beef' }])
    useFoodSelectionStore.getState().setFoodCounts({ Beef: 1 })

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialUser={initialUser}>
          <AuthConsumer />
        </AuthProvider>
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('auth-user')).toHaveTextContent('user-client')
    })
    expect(queryClient.getQueryData(queryKeys.foods('user-ssr'))).toBeUndefined()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
  })

  it('useTargetsModalStore opens, closes, and sets explicit open state', () => {
    expect(useTargetsModalStore.getState().isOpen).toBe(false)
    useTargetsModalStore.getState().openModal()
    expect(useTargetsModalStore.getState().isOpen).toBe(true)
    useTargetsModalStore.getState().closeModal()
    expect(useTargetsModalStore.getState().isOpen).toBe(false)
    useTargetsModalStore.getState().setOpen(true)
    expect(useTargetsModalStore.getState().isOpen).toBe(true)
  })

  it('queryKeys and lib/foods helpers return consistent keys, 21 default foods, and accurate calculations', () => {
    expect(queryKeys.foods('u1')).toEqual(['foods', 'u1'])
    expect(queryKeys.foodSummaries('u1')).toEqual(['food_summaries', 'u1'])
    expect(queryKeys.userTargets('u1')).toEqual(['user_targets', 'u1'])
    expect(queryKeys.meals('u1')).toEqual(['meals', 'u1'])
    expect(queryKeys.foods(undefined)).toEqual(['foods', undefined])

    expect(defaultFoods).toHaveLength(21)
    const names = new Set(defaultFoods.map((f) => f.name))
    expect(names.size).toBe(21)
    for (const food of defaultFoods) {
      expect(food.protein).toBeGreaterThanOrEqual(0)
      expect(food.calories).toBeGreaterThanOrEqual(0)
      expect(food.carbs).toBeGreaterThanOrEqual(0)
      expect(food.serving_size.length).toBeGreaterThan(0)
    }

    const totals = calculateTotalNutrition(defaultFoods, {
      'Chicken Breast': 2,
      'White Rice': 1,
      Unknown: 3
    })
    expect(totals.totalProtein).toBeCloseTo(64.66, 2)
    expect(totals.totalCalories).toBe(459)
    expect(totals.totalCarbs).toBeCloseTo(27.9, 2)
    expect(totals.foodItems).toHaveLength(2)

    expect(isProteinTargetHit(150, 150)).toBe(true)
    expect(isProteinTargetHit(151, 150)).toBe(true)
    expect(isProteinTargetHit(149.9, 150)).toBe(false)
    expect(formatNutritionValue(64.66)).toBe('64.7')
  })
})

