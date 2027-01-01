import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, waitFor } from '@testing-library/react'
import { addDays, format, subDays } from 'date-fns'
import type { Food, FoodSummary } from '@/lib/types'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { createQueryWrapper, makeMockSession } from './helpers/query-wrapper'

const { fromMock, toastSuccessMock, toastErrorMock, toastDismissMock } = vi.hoisted(() => ({
  fromMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
  toastDismissMock: vi.fn()
}))

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    from: (...args: unknown[]) => fromMock(...args)
  }
}))

vi.mock('react-hot-toast', () => {
  const toastFn = Object.assign(vi.fn(), {
    success: toastSuccessMock,
    error: toastErrorMock,
    dismiss: toastDismissMock
  })
  return { toast: toastFn, default: toastFn }
})

import { useFoodSummaries } from '@/hooks/useFoodSummaries'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'White Rice', serving_size: '100g', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 3, name: 'Banana', serving_size: '100g', protein: 1.1, calories: 89, carbs: 22.8 }
]

describe('useFoodSummaries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useFoodSelectionStore.setState({ foodCounts: {}, hasHydrated: false })
  })

  it('auto-seeds 77 demo summaries sorted newest-first for first-time anonymous guests only', async () => {
    const guestId = 'guest-summary-seed'
    const insertMock = vi.fn((rows: FoodSummary[]) => ({
      select: vi.fn().mockResolvedValue({ data: rows, error: null })
    }))

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null })
        })
      }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(guestId, true)), {
      wrapper: Wrapper
    })

    await waitFor(() => {
      expect(result.current.summaries).toHaveLength(77)
    })

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(`summaries_seeded_${guestId}`)).toBe('true')
    const dates = result.current.summaries.map((s) => new Date(s.date).getTime())
    for (let i = 1; i < dates.length; i += 1) {
      expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i])
    }

    // Registered non-anonymous user with empty table should NOT seed demo history
    insertMock.mockClear()
    const regId = 'registered-empty-user'
    const { Wrapper: RegWrapper } = createQueryWrapper()
    const { result: regResult } = renderHook(
      () => useFoodSummaries(makeMockSession(regId, false)),
      { wrapper: RegWrapper }
    )

    await waitFor(() => {
      expect(regResult.current.isLoadingSummaries).toBe(false)
    })
    expect(regResult.current.summaries).toEqual([])
    expect(insertMock).not.toHaveBeenCalled()
  })

  it('validates empty selections and missing sessions before mutating', async () => {
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(null), { wrapper: Wrapper })

    act(() => {
      result.current.saveFoodSummary(sampleFoods, { '1': 1 })
    })
    expect(toastErrorMock).toHaveBeenCalledWith('No user session found.')

    toastErrorMock.mockClear()
    const userId = 'user-empty-selection'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')
    fromMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null })
        })
      })
    })

    const { Wrapper: AuthedWrapper } = createQueryWrapper()
    const { result: authedResult } = renderHook(
      () => useFoodSummaries(makeMockSession(userId)),
      { wrapper: AuthedWrapper }
    )
    await waitFor(() => expect(authedResult.current.isLoadingSummaries).toBe(false))

    act(() => {
      authedResult.current.saveFoodSummary(sampleFoods, {})
    })
    expect(toastErrorMock).toHaveBeenCalledWith('Please select food to save.')
  })

  it('inserts a new daily summary and clears Zustand foodCounts on a day with no existing summary', async () => {
    const userId = 'user-save-new-day'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    let dbRows: FoodSummary[] = []
    const insertMock = vi.fn(async (row: FoodSummary) => {
      dbRows = [row]
      return { error: null }
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
        })
      }),
      insert: insertMock
    }))

    useFoodSelectionStore.getState().setFoodCounts({ '1': 1.5, '2': 1 })
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.isLoadingSummaries).toBe(false))

    act(() => {
      result.current.saveFoodSummary(sampleFoods, useFoodSelectionStore.getState().foodCounts)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Your daily food summary has been saved.')
    })

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
    expect(result.current.summaries).toHaveLength(1)
    expect(result.current.summaries[0].totalCalories).toBe(376.5)
    expect(result.current.summaries[0].totalProtein).toBeCloseTo(49.16, 2)
  })

  it('merges overlapping and new foods into today’s existing summary using update', async () => {
    const userId = 'user-merge-same-day'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    const existingToday: FoodSummary = {
      id: 'today-summary-1',
      user_id: userId,
      date: new Date().toISOString(),
      totalProtein: 31,
      totalCalories: 165,
      totalCarbs: 0,
      foods: [{ name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }]
    }

    let dbRows: FoodSummary[] = [existingToday]
    const updateSingleMock = vi.fn().mockResolvedValue({ data: { id: 'today-summary-1' }, error: null })
    const updateMock = vi.fn((patch: Partial<FoodSummary>) => {
      dbRows = [{ ...existingToday, ...patch } as FoodSummary]
      return {
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({ single: updateSingleMock })
          })
        })
      }
    })
    const insertMock = vi.fn()

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
        })
      }),
      update: updateMock,
      insert: insertMock
    }))

    useFoodSelectionStore.getState().setFoodCounts({ '1': 2, '3': 0.5 })
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.summaries).toHaveLength(1))

    act(() => {
      result.current.saveFoodSummary(sampleFoods, useFoodSelectionStore.getState().foodCounts)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith("Added to today's food summary.")
    })

    expect(insertMock).not.toHaveBeenCalled()
    expect(updateMock).toHaveBeenCalledTimes(1)
    expect(result.current.summaries).toHaveLength(1)
    expect(result.current.summaries[0].id).toBe('today-summary-1')
    expect(result.current.summaries[0].foods).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 3, protein: 93, calories: 495, carbs: 0 },
      { food_id: 3, name: 'Banana', count: 0.5, protein: 0.55, calories: 44.5, carbs: 11.4 }
    ])
    expect(result.current.summaries[0].totalCalories).toBe(539.5)
  })

  it('atomically rolls back both summaries cache and Zustand foodCounts when save fails, and rolls back delete on error', async () => {
    const userId = 'user-summary-rollback'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    const existingPast: FoodSummary = {
      id: 'past-1',
      user_id: userId,
      date: '2026-12-01T12:00:00.000Z',
      totalProtein: 100,
      totalCalories: 1500,
      totalCarbs: 150,
      foods: [{ name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 }]
    }

    let resolveInsert!: (val: { error: Error }) => void
    const insertPromise = new Promise<{ error: Error }>((resolve) => {
      resolveInsert = resolve
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [existingPast], error: null })
        })
      }),
      insert: vi.fn().mockReturnValue(insertPromise),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: new Error('Delete failed') })
        })
      })
    }))

    useFoodSelectionStore.getState().setFoodCounts({ '1': 2 })

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.summaries).toEqual([existingPast]))

    act(() => {
      result.current.saveFoodSummary(sampleFoods, { '1': 2 })
    })

    // Optimistic state cleared foodCounts and added new item
    await waitFor(() => {
      expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
      expect(result.current.summaries).toHaveLength(2)
    })

    // Fail insert -> atomic rollback restores both foodCounts and summaries
    await act(async () => {
      resolveInsert({ error: new Error('Insert rejected') })
    })

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to save food summary.')
    })
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ '1': 2 })
    expect(result.current.summaries).toEqual([existingPast])

    // Delete failure also rolls back
    toastErrorMock.mockClear()
    act(() => {
      result.current.deleteFoodSummary('past-1')
    })

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to delete food summary')
    })
    expect(result.current.summaries).toEqual([existingPast])
  })

  it('auto-consolidates pre-existing duplicate same-day rows on fetch and persists cleanup', async () => {
    const userId = 'user-consolidate-dupes'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    const now = new Date()
    const earlier = new Date(now.getTime() - 60_000)
    // Simulate Postgres timestamp without time zone (stripped Z)
    const stripZ = (iso: string) => iso.replace(/Z$/, '')

    let dbRows: FoodSummary[] = [
      {
        id: 'dupe-newest',
        user_id: userId,
        date: stripZ(now.toISOString()),
        totalProtein: 31,
        totalCalories: 165,
        totalCarbs: 0,
        foods: [{ food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }]
      },
      {
        id: 'dupe-older',
        user_id: userId,
        date: stripZ(earlier.toISOString()),
        totalProtein: 1.1,
        totalCalories: 89,
        totalCarbs: 22.8,
        foods: [{ food_id: 3, name: 'Banana', count: 1, protein: 1.1, calories: 89, carbs: 22.8 }]
      }
    ]

    const updateSingleMock = vi.fn().mockResolvedValue({ data: { id: 'dupe-newest' }, error: null })
    const updateMock = vi.fn((patch: Partial<FoodSummary>) => {
      dbRows = dbRows.map((row) => (row.id === 'dupe-newest' ? { ...row, ...patch } : row))
      return {
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({ single: updateSingleMock })
          })
        })
      }
    })
    const deleteMock = vi.fn(() => ({
      eq: vi.fn((_col: string, id: string) => ({
        eq: vi.fn(async () => {
          dbRows = dbRows.filter((row) => row.id !== id)
          return { error: null }
        })
      }))
    }))

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
        })
      }),
      update: updateMock,
      delete: deleteMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.summaries).toHaveLength(1))
    expect(result.current.summaries[0].id).toBe('dupe-newest')
    expect(result.current.summaries[0].totalCalories).toBe(254)
    expect(result.current.summaries[0].foods).toHaveLength(2)
    expect(updateMock).toHaveBeenCalledTimes(1)
    expect(deleteMock).toHaveBeenCalledTimes(1)
  })

  it('saves and merges past-day summaries via targetDate, clamps future dates, and keeps newest-first order', async () => {
    const userId = 'user-past-date-save'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    const today = new Date()
    const twoDaysAgoKey = format(subDays(today, 2), 'yyyy-MM-dd')
    const twoDaysAgoLabel = format(subDays(today, 2), 'MMM d')
    const tomorrowKey = format(addDays(today, 1), 'yyyy-MM-dd')

    const existingToday: FoodSummary = {
      id: 'today-row',
      user_id: userId,
      date: today.toISOString(),
      totalProtein: 31,
      totalCalories: 165,
      totalCarbs: 0,
      foods: [{ food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }]
    }

    let dbRows: FoodSummary[] = [existingToday]
    const insertMock = vi.fn(async (row: FoodSummary) => {
      dbRows = [...dbRows, row]
      return { error: null }
    })
    const updateSingleMock = vi.fn().mockResolvedValue({ data: { id: 'updated' }, error: null })
    const updateMock = vi.fn((patch: Partial<FoodSummary>) => ({
      eq: vi.fn((_col: string, id: string) => {
        dbRows = dbRows.map((row) => (row.id === id ? { ...row, ...patch } : row))
        return {
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({ single: updateSingleMock })
          })
        }
      })
    }))

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
        })
      }),
      insert: insertMock,
      update: updateMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.summaries).toHaveLength(1))

    // 1. Insert new summary for 2 days ago
    const onSaved = vi.fn()
    act(() => {
      result.current.saveFoodSummary(sampleFoods, { '1': 1 }, twoDaysAgoKey, { onSaved })
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith(
        `Saved food summary for ${twoDaysAgoLabel}.`
      )
    })
    expect(onSaved).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledTimes(1)
    // Sorted newest-first: today first, 2 days ago second
    expect(result.current.summaries).toHaveLength(2)
    expect(result.current.summaries[0].id).toBe('today-row')

    // 2. Save again to the same past date -> merges via update instead of inserting a duplicate
    toastSuccessMock.mockClear()
    act(() => {
      result.current.saveFoodSummary(sampleFoods, { '3': 1 }, twoDaysAgoKey)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith(
        `Added to ${twoDaysAgoLabel} food summary.`
      )
    })
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(updateMock).toHaveBeenCalledTimes(1)
    expect(result.current.summaries).toHaveLength(2)
    expect(result.current.summaries[1].totalCalories).toBe(254)

    // 3. Passing a future date clamps to Today and merges into existingToday
    toastSuccessMock.mockClear()
    act(() => {
      result.current.saveFoodSummary(sampleFoods, { '3': 1 }, tomorrowKey)
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith("Added to today's food summary.")
    })
    expect(result.current.summaries).toHaveLength(2)
    expect(result.current.summaries[0].totalCalories).toBe(254)
  })

  it('shows Undo toast when deleting a summary and restores it cleanly when Undo is clicked', async () => {
    const userId = 'user-undo-summary'
    localStorage.setItem(`summaries_seeded_${userId}`, 'true')

    const existingPast: FoodSummary = {
      id: 'past-undo-1',
      user_id: userId,
      date: '2026-12-10T12:00:00.000Z',
      totalProtein: 31,
      totalCalories: 165,
      totalCarbs: 0,
      foods: [{ food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }]
    }

    let dbRows: FoodSummary[] = [existingPast]
    const insertMock = vi.fn(async (row: FoodSummary) => {
      dbRows = [row, ...dbRows]
      return { error: null }
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
        })
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn((_col: string, id: string) => ({
          eq: vi.fn(async () => {
            dbRows = dbRows.filter((row) => row.id !== id)
            return { error: null }
          })
        }))
      }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodSummaries(makeMockSession(userId)), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.summaries).toHaveLength(1))

    act(() => {
      result.current.deleteFoodSummary('past-undo-1')
    })

    await waitFor(() => {
      expect(result.current.summaries).toEqual([])
      expect(toastSuccessMock).toHaveBeenCalledTimes(1)
    })

    const toastRenderer = toastSuccessMock.mock.calls[0][0]
    expect(typeof toastRenderer).toBe('function')
    const { getByRole } = render(toastRenderer({ id: 't-summary' }))
    fireEvent.click(getByRole('button', { name: 'Undo' }))

    await waitFor(() => {
      expect(result.current.summaries).toHaveLength(1)
      expect(result.current.summaries[0].id).toBe('past-undo-1')
      expect(toastSuccessMock).toHaveBeenCalledWith('Food summary restored')
    })
    expect(toastDismissMock).toHaveBeenCalledWith('t-summary')
    expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({ id: 'past-undo-1' }))
  })
})
