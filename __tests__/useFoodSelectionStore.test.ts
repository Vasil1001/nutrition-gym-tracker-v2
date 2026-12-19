import { beforeEach, describe, expect, it, vi } from 'vitest'

const memoryStorage = vi.hoisted(() => {
  const map = new Map<string, string>()
  const storage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
    clear: () => {
      map.clear()
    }
  }
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('window', { localStorage: storage })
  return map
})

import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

describe('useFoodSelectionStore', () => {
  beforeEach(() => {
    memoryStorage.clear()
    useFoodSelectionStore.setState({ foodCounts: {}, hasHydrated: false })
  })

  it('adds foods and increments existing counts', () => {
    const store = useFoodSelectionStore.getState()
    store.addFood('Chicken Breast')
    store.addFood('Chicken Breast')
    store.addFood('White Rice')

    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      'Chicken Breast': 2,
      'White Rice': 1
    })
  })

  it('decrements counts and deletes keys when reaching zero', () => {
    useFoodSelectionStore.getState().setFoodCounts({
      'Chicken Breast': 2,
      'White Rice': 1
    })

    useFoodSelectionStore.getState().removeFood('Chicken Breast')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      'Chicken Breast': 1,
      'White Rice': 1
    })

    useFoodSelectionStore.getState().removeFood('Chicken Breast')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      'White Rice': 1
    })
    expect('Chicken Breast' in useFoodSelectionStore.getState().foodCounts).toBe(false)
  })

  it('handles removing missing foods and clearing all selections', () => {
    useFoodSelectionStore.getState().setFoodCounts({ Salmon: 2 })
    useFoodSelectionStore.getState().removeFood('Nonexistent')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ Salmon: 2 })

    useFoodSelectionStore.getState().clearFoods()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
  })

  it('removes an entire food entry regardless of count without affecting other foods', () => {
    useFoodSelectionStore.getState().setFoodCounts({
      'Chicken Breast': 4,
      'White Rice': 2
    })

    useFoodSelectionStore.getState().removeFoodEntry('Chicken Breast')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      'White Rice': 2
    })
    expect('Chicken Breast' in useFoodSelectionStore.getState().foodCounts).toBe(false)
  })
})
