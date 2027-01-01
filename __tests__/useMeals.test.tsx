import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, waitFor } from '@testing-library/react'
import {
  buildMealFromSelection,
  hydrateMealWithLiveFoods,
  resolveMealToFoodEntries,
  sortMeals
} from '@/lib/meal-utils'
import type { Food, SavedMeal } from '@/lib/types'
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

import { useMeals } from '@/hooks/useMeals'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '1 small fillet (100g)', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'White Rice', serving_size: '1/2 cup cooked (100g)', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 3, name: 'Broccoli', serving_size: '1 cup florets (85g)', protein: 2.5, calories: 31, carbs: 6 },
  { id: 4, name: 'Greek Yogurt', serving_size: '3/4 cup (170g)', protein: 17.3, calories: 100, carbs: 6.1 },
  { id: 5, name: 'Banana', serving_size: '1 small banana (100g)', protein: 1.1, calories: 89, carbs: 22.8 },
  { id: 6, name: 'Almonds', serving_size: '1 handful (28g)', protein: 6, calories: 164, carbs: 6 }
]

describe('meal-utils & useMeals', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('buildMealFromSelection and resolveMealToFoodEntries handle id match, name fallback, and missing items', () => {
    const payload = buildMealFromSelection('  Post-Workout  ', sampleFoods, {
      '1': 1.5,
      '2': 1,
      '999': 2
    })

    expect(payload.name).toBe('Post-Workout')
    expect(payload.items).toHaveLength(2)
    expect(payload.totalProtein).toBeCloseTo(49.16, 2)
    expect(payload.totalCalories).toBe(376.5)

    const meal: SavedMeal = {
      id: 'm1',
      user_id: 'u1',
      name: 'Mixed',
      totalProtein: 0,
      totalCalories: 0,
      totalCarbs: 0,
      items: [
        { food_id: 1, name: 'Old Chicken Name', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
        { name: 'broccoli', count: 1, protein: 2.5, calories: 31, carbs: 6 },
        { food_id: 777, name: 'Deleted Food', count: 1, protein: 10, calories: 100, carbs: 10 }
      ]
    }

    expect(resolveMealToFoodEntries(meal, sampleFoods)).toEqual({
      matched: [
        { foodKey: '1', count: 1.5 },
        { foodKey: '3', count: 1 }
      ],
      missingNames: ['Deleted Food']
    })

    // Live meal hydration updates renamed food names, serving sizes, and macros,
    // while keeping deleted catalog items flagged as missing
    const hydrated = hydrateMealWithLiveFoods(meal, sampleFoods)
    expect(hydrated.hydratedItems[0].name).toBe('Chicken Breast')
    expect(hydrated.hydratedItems[0].serving_size).toBe('1 small fillet (100g)')
    expect(hydrated.hydratedItems[0].calories).toBe(247.5)
    expect(hydrated.hydratedItems[0].unitProtein).toBe(31)
    expect(hydrated.hydratedItems[0].isMissing).toBe(false)
    expect(hydrated.hydratedItems[2].isMissing).toBe(true)

    const sortedByCal = sortMeals(
      [
        { ...meal, id: 'high', name: 'B Meal', totalCalories: 600, totalProtein: 20 },
        { ...meal, id: 'low', name: 'A Meal', totalCalories: 200, totalProtein: 45 }
      ],
      'cal-asc'
    )
    expect(sortedByCal.map((m) => m.id)).toEqual(['low', 'high'])
    expect(sortMeals(sortedByCal, 'protein-desc').map((m) => m.id)).toEqual(['low', 'high'])
    expect(sortMeals(sortedByCal, 'name-asc').map((m) => m.id)).toEqual(['low', 'high'])
    expect(sortMeals(sortedByCal, 'cal-desc').map((m) => m.id)).toEqual(['high', 'low'])
  })

  it('auto-seeds starter meals once for anonymous guest demos only', async () => {
    const guestId = 'guest-meals-1'
    const fullDemoFoods: Food[] = [
      ...sampleFoods,
      { id: 7, name: 'Eggs', serving_size: '1 large egg (50g)', protein: 6.3, calories: 72, carbs: 0.36 },
      { id: 8, name: 'Oats', serving_size: '1/2 cup dry (40g)', protein: 5.3, calories: 154, carbs: 27.4 },
      { id: 9, name: 'Milk', serving_size: '1 cup (240ml)', protein: 7.9, calories: 149, carbs: 12.3 }
    ]
    const insertMock = vi.fn((rows: SavedMeal[]) => ({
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
    const { result } = renderHook(() => useMeals(makeMockSession(guestId, true), fullDemoFoods, false), {
      wrapper: Wrapper
    })

    await waitFor(() => {
      expect(result.current.meals).toHaveLength(3)
    })
    expect(result.current.meals.find((m) => m.name === 'High-Protein Breakfast Bowl')?.items).toHaveLength(5)

    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(`meals_seeded_${guestId}`)).toBe('true')
  })

  it('falls back gracefully when public.meals table is missing', async () => {
    const userId = 'user-missing-table'
    fromMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: null,
            error: { code: 'PGRST205', message: "Could not find the table 'public.meals'" }
          })
        })
      })
    })

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useMeals(makeMockSession(userId), sampleFoods), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.isLoadingMeals).toBe(false))
    expect(result.current.meals).toEqual([])
    expect(result.current.isMealsTableMissing).toBe(true)
  })

  it('creates a meal and rolls back optimistic rename and delete on failure', async () => {
    const userId = 'user-meals-crud'
    localStorage.setItem(`meals_seeded_${userId}`, 'true')

    const existingMeal: SavedMeal = {
      id: 'meal-existing',
      user_id: userId,
      name: 'Morning Bowl',
      items: [{ food_id: 4, name: 'Greek Yogurt', count: 1, protein: 17.3, calories: 100, carbs: 6.1 }],
      totalProtein: 17.3,
      totalCalories: 100,
      totalCarbs: 6.1
    }

    let resolveDelete!: (val: { error: Error | null }) => void
    let resolveUpdate!: (val: { data: SavedMeal | null; error: Error | null }) => void

    fromMock.mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [existingMeal], error: null })
        })
      }),
      insert: vi.fn((row: SavedMeal) => ({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: row, error: null })
        })
      })),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockImplementation(
                () =>
                  new Promise((resolve) => {
                    resolveUpdate = resolve
                  })
              )
            })
          })
        })
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockImplementation(
            () =>
              new Promise((resolve) => {
                resolveDelete = resolve
              })
          )
        })
      })
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useMeals(makeMockSession(userId), sampleFoods), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.meals).toEqual([existingMeal]))

    // Create meal
    const payload = buildMealFromSelection('Dinner Combo', sampleFoods, { '1': 1 })
    await act(async () => {
      await result.current.createMeal(payload)
    })
    expect(toastSuccessMock).toHaveBeenCalledWith('Saved meal "Dinner Combo"')

    // Full edit meal failure rolls back name, items, and totals
    let updatePromise!: Promise<SavedMeal>
    act(() => {
      updatePromise = result.current
        .updateMeal({
          id: 'meal-existing',
          name: 'Updated Fail',
          items: [
            ...existingMeal.items,
            { food_id: 5, name: 'Banana', count: 1, protein: 1.1, calories: 89, carbs: 22.8 }
          ],
          totalProtein: 18.4,
          totalCalories: 189,
          totalCarbs: 28.9
        })
        .catch(() => existingMeal)
    })
    await waitFor(() => {
      expect(result.current.meals[0].name).toBe('Updated Fail')
      expect(result.current.meals[0].items).toHaveLength(2)
      expect(result.current.meals[0].totalCalories).toBe(189)
    })
    await act(async () => {
      resolveUpdate({ data: null, error: new Error('Update failed') })
      await updatePromise
    })
    expect(toastErrorMock).toHaveBeenCalledWith('Failed to update meal')
    await waitFor(() => {
      expect(result.current.meals[0].name).toBe('Morning Bowl')
      expect(result.current.meals[0].items).toHaveLength(1)
    })

    // Delete failure rolls back
    act(() => {
      result.current.deleteMeal('meal-existing')
    })
    await waitFor(() => expect(result.current.meals).toEqual([]))
    await act(async () => {
      resolveDelete({ error: new Error('Delete failed') })
    })
    expect(toastErrorMock).toHaveBeenCalledWith('Failed to delete meal')
    await waitFor(() => expect(result.current.meals).toEqual([existingMeal]))
  })

  it('shows an Undo toast when deleting a meal and restores it cleanly on Undo', async () => {
    const userId = 'user-undo-meal'
    localStorage.setItem(`meals_seeded_${userId}`, 'true')

    const existingMeal: SavedMeal = {
      id: 'meal-undo-1',
      user_id: userId,
      name: 'Post-Workout Bowl',
      items: [{ food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }],
      totalProtein: 31,
      totalCalories: 165,
      totalCarbs: 0
    }

    let dbRows: SavedMeal[] = [existingMeal]
    const insertMock = vi.fn((row: SavedMeal) => {
      dbRows = [row, ...dbRows]
      return {
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: row, error: null })
        })
      }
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
            dbRows = dbRows.filter((m) => m.id !== id)
            return { error: null }
          })
        }))
      }),
      insert: insertMock
    }))

    const { Wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useMeals(makeMockSession(userId), sampleFoods), {
      wrapper: Wrapper
    })

    await waitFor(() => expect(result.current.meals).toEqual([existingMeal]))

    act(() => {
      result.current.deleteMeal('meal-undo-1')
    })

    await waitFor(() => {
      expect(result.current.meals).toEqual([])
      expect(toastSuccessMock).toHaveBeenCalledTimes(1)
    })

    const toastRenderer = toastSuccessMock.mock.calls[0][0]
    expect(typeof toastRenderer).toBe('function')
    const { getByRole } = render(toastRenderer({ id: 't-meal' }))
    fireEvent.click(getByRole('button', { name: 'Undo' }))

    await waitFor(() => {
      expect(result.current.meals).toEqual([existingMeal])
      expect(toastSuccessMock).toHaveBeenCalledWith('Restored "Post-Workout Bowl"')
    })
    expect(toastDismissMock).toHaveBeenCalledWith('t-meal')
    expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({ id: 'meal-undo-1' }))
  })
})
