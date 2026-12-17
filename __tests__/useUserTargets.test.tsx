import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { SavedTargets } from '@/lib/types'
import { createQueryWrapper, makeMockSession } from './helpers/query-wrapper'

const { fromMock, toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  fromMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn()
}))

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    from: (...args: unknown[]) => fromMock(...args)
  }
}))

vi.mock('react-hot-toast', () => {
  const toastFn = Object.assign(vi.fn(), {
    success: toastSuccessMock,
    error: toastErrorMock
  })
  return { toast: toastFn, default: toastFn }
})

import { useUserTargets } from '@/hooks/useUserTargets'

function makeSelectChain(result: { data: unknown; error: unknown }) {
  return {
    select: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue(result)
          })
        })
      })
    })
  }
}

describe('useUserTargets', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('returns DEFAULT_TARGETS with hasSavedTargets=false for a registered user with no saved row', async () => {
    const userId = 'reg-no-targets'
    const insertMock = vi.fn()

    fromMock.mockReturnValue({
      ...makeSelectChain({ data: null, error: null }),
      insert: insertMock
    })

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useUserTargets(makeMockSession(userId, false)), {
      wrapper: Wrapper
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.hasSavedTargets).toBe(false)
    expect(result.current.targets).toEqual({
      calories: { target: 2000, current: 0 },
      protein: { target: 150, current: 0 },
      carbs: { target: 250, current: 0 }
    })
    expect(insertMock).not.toHaveBeenCalled()
  })

  it('auto-seeds guest demo targets once for an anonymous user and returns hasSavedTargets=true', async () => {
    const guestId = 'guest-targets-seed'
    const insertMock = vi.fn().mockResolvedValue({ error: null })

    fromMock.mockImplementation(() => ({
      ...makeSelectChain({ data: null, error: null }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useUserTargets(makeMockSession(guestId, true)), {
      wrapper: Wrapper
    })

    await waitFor(() => {
      expect(result.current.hasSavedTargets).toBe(true)
    })

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(`targets_seeded_${guestId}`)).toBe('true')
    expect(result.current.targets.bmi).toBeCloseTo(24.1, 1)
    expect(result.current.targets.calories.target).toBeGreaterThan(1800)
  })

  it('maps existing snake_case user_targets row into SavedTargets', async () => {
    const userId = 'user-with-targets'
    const dbRow = {
      id: 'target-row-1',
      user_id: userId,
      calories_target: 2650,
      protein_target: 185,
      carbs_target: 310,
      bmi: 23.8,
      bmi_position: 44,
      bmi_status: { status: 'Normal weight', color: '#22c55e' },
      underweight_max: 17.5,
      normal_max: 50,
      overweight_max: 75,
      height_cm: 182,
      weight_kg: 79
    }

    fromMock.mockReturnValue(makeSelectChain({ data: dbRow, error: null }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useUserTargets(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => {
      expect(result.current.hasSavedTargets).toBe(true)
    })

    expect(result.current.targets).toEqual({
      calories: { target: 2650, current: 0 },
      protein: { target: 185, current: 0 },
      carbs: { target: 310, current: 0 },
      bmi: 23.8,
      bmiPosition: 44,
      bmiStatus: { status: 'Normal weight', color: '#22c55e' },
      underweightMax: 17.5,
      normalMax: 50,
      overweightMax: 75,
      heightCm: 182,
      weightKg: 79
    })
  })

  it('inserts or updates targets and rolls back optimistically on DB error', async () => {
    const userId = 'user-update-targets'
    let currentRow: Record<string, unknown> | null = null
    let shouldFailNextWrite = false

    const insertMock = vi.fn(async (row: Record<string, unknown>) => {
      if (shouldFailNextWrite) return { error: new Error('Insert failed') }
      currentRow = { id: 'row-new', ...row }
      return { error: null }
    })

    const updateEqMock = vi.fn(async (patch: Record<string, unknown>) => {
      if (shouldFailNextWrite) return { error: new Error('Update failed') }
      currentRow = { ...currentRow, ...patch }
      return { error: null }
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockImplementation(async () => ({ data: currentRow, error: null }))
            })
          })
        })
      }),
      insert: insertMock,
      update: vi.fn((patch: Record<string, unknown>) => ({
        eq: vi.fn().mockImplementation(() => updateEqMock(patch))
      }))
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useUserTargets(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    const firstTargets: SavedTargets = {
      calories: { target: 2500, current: 0 },
      protein: { target: 180, current: 0 },
      carbs: { target: 290, current: 0 },
      bmi: 24.2,
      bmiPosition: 46,
      bmiStatus: { status: 'Normal weight', color: '#22c55e' },
      heightCm: 180,
      weightKg: 78
    }

    // 1. Insert when no row exists
    act(() => {
      result.current.updateTargets(firstTargets)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Daily nutrition targets saved')
    })
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(result.current.targets.calories.target).toBe(2500)

    // 2. Update when existing row exists
    toastSuccessMock.mockClear()
    const secondTargets: SavedTargets = {
      ...firstTargets,
      calories: { target: 2700, current: 0 }
    }
    act(() => {
      result.current.updateTargets(secondTargets)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Daily nutrition targets saved')
    })
    expect(updateEqMock).toHaveBeenCalledTimes(1)
    expect(result.current.targets.calories.target).toBe(2700)

    // 3. Failure rolls back to previous targets (2700)
    shouldFailNextWrite = true
    const failingTargets: SavedTargets = {
      ...secondTargets,
      calories: { target: 3100, current: 0 }
    }
    act(() => {
      result.current.updateTargets(failingTargets)
    })

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to save nutrition targets')
    })
    expect(result.current.targets.calories.target).toBe(2700)
  })
})

