import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, waitFor } from '@testing-library/react'
import { defaultFoods } from '@/lib/foods'
import type { Food } from '@/lib/types'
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

import { useFoodData } from '@/hooks/useFoodData'

describe('useFoodData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('stays disabled when session is null and rejects addFood without a user session', async () => {
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(null), { wrapper: Wrapper })

    expect(result.current.foodsArray).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(fromMock).not.toHaveBeenCalled()

    await expect(
      result.current.addFood({
        name: 'Custom Oats',
        serving_size: '50g',
        protein: 6,
        calories: 190,
        carbs: 34
      })
    ).rejects.toThrow('You must be logged in to add food')
  })

  it('auto-seeds defaultFoods once for a new user when foods table is empty and skips on subsequent mounts', async () => {
    const userId = 'user-seed-once'
    const seededRows: Food[] = defaultFoods.map((food, idx) => ({
      ...food,
      id: idx + 1,
      user_id: userId
    }))

    const selectEqMock = vi.fn().mockResolvedValue({ data: [], error: null })
    const insertSelectMock = vi.fn().mockResolvedValue({ data: seededRows, error: null })
    const insertMock = vi.fn().mockReturnValue({ select: insertSelectMock })

    fromMock.mockImplementation((table: string) => {
      expect(table).toBe('foods')
      return {
        select: vi.fn().mockReturnValue({ eq: selectEqMock }),
        insert: insertMock
      }
    })

    const session = makeMockSession(userId)
    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(session), { wrapper: Wrapper })

    await waitFor(() => {
      expect(result.current.foodsArray).toHaveLength(defaultFoods.length)
    })

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock.mock.calls[0][0]).toHaveLength(defaultFoods.length)
    expect(insertMock.mock.calls[0][0][0]).toMatchObject({ user_id: userId })
    expect(localStorage.getItem(`foods_seeded_${userId}`)).toBe('true')

    // Second mount with fresh QueryClient & empty result should NOT re-seed because localStorage flag is set
    insertMock.mockClear()
    const { Wrapper: Wrapper2 } = createQueryWrapper()
    const { result: result2 } = renderHook(() => useFoodData(session), { wrapper: Wrapper2 })

    await waitFor(() => {
      expect(result2.current.isLoading).toBe(false)
    })
    expect(insertMock).not.toHaveBeenCalled()
  })

  it('returns existing foods directly without inserting and marks foods_seeded flag', async () => {
    const userId = 'user-existing-foods'
    const existingFoods: Food[] = [
      { id: 10, user_id: userId, name: 'Eggs', serving_size: '50g', protein: 6.3, calories: 72, carbs: 0.36 }
    ]

    const insertMock = vi.fn()
    fromMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: existingFoods, error: null })
      }),
      insert: insertMock
    })

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(makeMockSession(userId)), { wrapper: Wrapper })

    await waitFor(() => {
      expect(result.current.foodsArray).toEqual(existingFoods)
    })
    expect(insertMock).not.toHaveBeenCalled()
    expect(localStorage.getItem(`foods_seeded_${userId}`)).toBe('true')
  })

  it('adds custom food and missing default foods and updates query cache', async () => {
    const userId = 'user-add-foods'
    localStorage.setItem(`foods_seeded_${userId}`, 'true')

    const initialFoods: Food[] = [
      { id: 1, user_id: userId, name: 'White Rice', serving_size: '100g', protein: 2.66, calories: 129, carbs: 27.9 }
    ]
    const createdFood: Food = {
      id: 99,
      user_id: userId,
      name: 'Skyr',
      serving_size: '150g',
      protein: 18,
      calories: 95,
      carbs: 6
    }
    const addedMissing: Food[] = [
      { id: 100, user_id: userId, name: 'Salmon', serving_size: '113g', protein: 23, calories: 206, carbs: 0 }
    ]

    const singleMock = vi.fn().mockResolvedValue({ data: createdFood, error: null })
    const insertMock = vi.fn((payload: Array<Record<string, unknown>>) => {
      if (payload.length === 1 && payload[0].name === 'Skyr') {
        return { select: vi.fn().mockReturnValue({ single: singleMock }) }
      }
      return { select: vi.fn().mockResolvedValue({ data: addedMissing, error: null }) }
    })

    let selectCount = 0
    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockImplementation(async () => {
          selectCount += 1
          if (selectCount === 1) return { data: initialFoods, error: null }
          return { data: [createdFood, ...initialFoods, ...addedMissing], error: null }
        })
      }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(makeMockSession(userId)), { wrapper: Wrapper })

    await waitFor(() => {
      expect(result.current.foodsArray).toEqual(initialFoods)
    })

    await act(async () => {
      const added = await result.current.addFood({
        name: 'Skyr',
        serving_size: '150g',
        protein: 18,
        calories: 95,
        carbs: 6
      })
      expect(added).toEqual(createdFood)
    })

    await waitFor(() => {
      expect(result.current.foodsArray.some((f) => f.name === 'Skyr')).toBe(true)
    })

    // Short-circuit empty missingFoods cleanly
    act(() => {
      result.current.addDefaultFoods([])
    })
    expect(toastSuccessMock).not.toHaveBeenCalled()

    // Add missing defaults triggers success toast
    act(() => {
      result.current.addDefaultFoods([
        { name: 'Salmon', serving_size: '113g', protein: 23, calories: 206, carbs: 0 }
      ])
    })

    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith(
        'Added 1 missing default foods to your list'
      )
    })
  })

  it('optimistically removes a deleted food and rolls back + toasts error if Supabase delete fails', async () => {
    const userId = 'user-delete-rollback'
    localStorage.setItem(`foods_seeded_${userId}`, 'true')

    const foodA: Food = {
      id: 1,
      user_id: userId,
      name: 'Chicken Breast',
      serving_size: '100g',
      protein: 31,
      calories: 165,
      carbs: 0
    }
    const foodB: Food = {
      id: 2,
      user_id: userId,
      name: 'Salmon',
      serving_size: '113g',
      protein: 23,
      calories: 206,
      carbs: 0
    }

    let rejectDelete!: (err: Error) => void
    const deletePromise = new Promise<{ error: Error }>((resolve) => {
      rejectDelete = (err) => resolve({ error: err })
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: [foodA, foodB], error: null })
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue(deletePromise)
        })
      })
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(makeMockSession(userId)), { wrapper: Wrapper })

    await waitFor(() => {
      expect(result.current.foodsArray).toHaveLength(2)
    })

    act(() => {
      result.current.deleteFood(foodA)
    })

    // Optimistically removed before delete promise resolves
    await waitFor(() => {
      expect(result.current.foodsArray).toEqual([foodB])
    })

    // Reject delete -> rolls back to [foodA, foodB]
    await act(async () => {
      rejectDelete(new Error('RLS delete failure'))
    })

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to delete food')
    })
    expect(result.current.foodsArray).toEqual([foodA, foodB])
  })

  it('optimistically updates a food and rolls back + toasts error if Supabase update fails', async () => {
    const userId = 'user-update-rollback'
    localStorage.setItem(`foods_seeded_${userId}`, 'true')

    const initialFood: Food = {
      id: 7,
      user_id: userId,
      name: 'Chicken Breast',
      serving_size: '1 small fillet (100g)',
      protein: 31,
      calories: 165,
      carbs: 0
    }
    const updatedRow: Food = {
      ...initialFood,
      name: 'Grilled Chicken',
      serving_size: '1 large fillet (150g)',
      protein: 46.5,
      calories: 247.5
    }

    let shouldFail = false
    let resolveUpdate!: (val: { data: Food | null; error: Error | null }) => void

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: [initialFood], error: null })
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockImplementation(
                () =>
                  new Promise((resolve) => {
                    if (shouldFail) {
                      resolveUpdate = resolve
                    } else {
                      resolve({ data: updatedRow, error: null })
                    }
                  })
              )
            })
          })
        })
      })
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(makeMockSession(userId)), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.foodsArray).toEqual([initialFood]))

    await act(async () => {
      const updated = await result.current.updateFood({
        id: 7,
        name: updatedRow.name,
        serving_size: updatedRow.serving_size,
        protein: updatedRow.protein,
        calories: updatedRow.calories,
        carbs: updatedRow.carbs
      })
      expect(updated).toEqual(updatedRow)
    })

    expect(toastSuccessMock).toHaveBeenCalledWith('Food updated')

    // Now simulate failed update -> optimistic update rolls back
    shouldFail = true
    let caughtError: unknown
    let updatePromise!: Promise<Food>
    act(() => {
      updatePromise = result.current
        .updateFood({
          id: 7,
          name: 'Broken Edit',
          serving_size: '100g',
          protein: 99,
          calories: 999,
          carbs: 0
        })
        .catch((err) => {
          caughtError = err
          return initialFood
        })
    })

    await waitFor(() => {
      expect(result.current.foodsArray[0].name).toBe('Broken Edit')
    })

    await act(async () => {
      resolveUpdate({ data: null, error: new Error('RLS update failure') })
      await updatePromise
    })

    expect(caughtError).toBeInstanceOf(Error)
    expect(toastErrorMock).toHaveBeenCalledWith('Failed to update food')
    await waitFor(() => {
      expect(result.current.foodsArray[0].name).toBe('Chicken Breast')
    })
  })

  it('shows an Undo toast on food delete and restores the food with its original id and onUndo callback', async () => {
    const userId = 'user-undo-food'
    localStorage.setItem(`foods_seeded_${userId}`, 'true')

    const customFood: Food = {
      id: 42,
      user_id: userId,
      name: 'Skyr',
      serving_size: '150g',
      protein: 18,
      calories: 95,
      carbs: 6
    }

    let dbRows: Food[] = [customFood]
    const insertMock = vi.fn((rows: Food[]) => {
      dbRows = [...dbRows, rows[0]]
      return {
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: rows[0], error: null })
        })
      }
    })

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockImplementation(async () => ({ data: dbRows, error: null }))
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn((_col: string, id: number) => ({
          eq: vi.fn(async () => {
            dbRows = dbRows.filter((f) => f.id !== id)
            return { error: null }
          })
        }))
      }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFoodData(makeMockSession(userId)), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.foodsArray).toEqual([customFood]))

    const onSuccess = vi.fn()
    const onUndo = vi.fn()
    act(() => {
      result.current.deleteFood(customFood, { onSuccess, onUndo })
    })

    await waitFor(() => {
      expect(result.current.foodsArray).toEqual([])
      expect(onSuccess).toHaveBeenCalledTimes(1)
      expect(toastSuccessMock).toHaveBeenCalledTimes(1)
    })

    const toastRenderer = toastSuccessMock.mock.calls[0][0]
    expect(typeof toastRenderer).toBe('function')
    const { getByRole } = render(toastRenderer({ id: 't-food' }))
    fireEvent.click(getByRole('button', { name: 'Undo' }))

    await waitFor(() => {
      expect(result.current.foodsArray).toEqual([customFood])
      expect(onUndo).toHaveBeenCalledTimes(1)
      expect(toastSuccessMock).toHaveBeenCalledWith('Restored "Skyr"')
    })
    expect(toastDismissMock).toHaveBeenCalledWith('t-food')
    expect(insertMock).toHaveBeenCalledWith([expect.objectContaining({ id: 42, name: 'Skyr' })])
  })
})
