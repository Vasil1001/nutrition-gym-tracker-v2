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

  it('adds foods with integer increments and explicit fractional deltas without floating-point drift', () => {
    const store = useFoodSelectionStore.getState()
    store.addFood('1')
    store.addFood('1', 0.5)
    store.addFood('2', 0.1)
    store.addFood('2', 0.2)

    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      '1': 1.5,
      '2': 0.3
    })
  })

  it('snaps fractional portions to whole numbers on quick + and - taps without an explicit delta', () => {
    useFoodSelectionStore.getState().setFoodCounts({
      '1': 0.5,
      '2': 1.25,
      '3': 1.5,
      '4': 0.5
    })

    // Quick + snaps up to next whole serving
    useFoodSelectionStore.getState().addFood('1')
    useFoodSelectionStore.getState().addFood('2')
    expect(useFoodSelectionStore.getState().foodCounts['1']).toBe(1)
    expect(useFoodSelectionStore.getState().foodCounts['2']).toBe(2)

    // Next quick + on a whole number adds 1 normally
    useFoodSelectionStore.getState().addFood('2')
    expect(useFoodSelectionStore.getState().foodCounts['2']).toBe(3)

    // Quick - snaps down to previous whole serving (deleting when reaching 0)
    useFoodSelectionStore.getState().removeFood('3')
    useFoodSelectionStore.getState().removeFood('4')
    expect(useFoodSelectionStore.getState().foodCounts['3']).toBe(1)
    expect('4' in useFoodSelectionStore.getState().foodCounts).toBe(false)

    // Next quick - on integer 1 deletes the entry
    useFoodSelectionStore.getState().removeFood('3')
    expect('3' in useFoodSelectionStore.getState().foodCounts).toBe(false)
  })

  it('preserves exact arithmetic when explicit delta is passed to removeFood', () => {
    useFoodSelectionStore.getState().setFoodCounts({ '2': 0.5 })
    useFoodSelectionStore.getState().removeFood('2', 0.25)
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ '2': 0.25 })
  })

  it('sets exact counts, deletes on zero/negative, and adds multiple foods atomically', () => {
    const store = useFoodSelectionStore.getState()
    store.setFoodCount('1', 1.25)
    store.addMultipleFoods([
      { foodKey: '1', count: 0.75 },
      { foodKey: '3', count: 1.5 },
      { foodKey: '4', count: 0 }
    ])

    expect(useFoodSelectionStore.getState().foodCounts).toEqual({
      '1': 2,
      '3': 1.5
    })

    store.setFoodCount('3', 0)
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ '1': 2 })
  })

  it('handles removing missing foods, removing full entries, and clearing all selections', () => {
    useFoodSelectionStore.getState().setFoodCounts({ '5': 2, '6': 1.5 })
    useFoodSelectionStore.getState().removeFood('999')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ '5': 2, '6': 1.5 })

    useFoodSelectionStore.getState().removeFoodEntry('5')
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({ '6': 1.5 })
    expect('5' in useFoodSelectionStore.getState().foodCounts).toBe(false)

    useFoodSelectionStore.getState().clearFoods()
    expect(useFoodSelectionStore.getState().foodCounts).toEqual({})
  })
})
