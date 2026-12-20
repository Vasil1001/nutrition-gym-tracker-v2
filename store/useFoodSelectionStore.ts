import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { roundPortionCount } from '@/lib/portion-utils'

interface FoodSelectionState {
  foodCounts: Record<string, number>
  hasHydrated: boolean
  addFood: (foodKey: string, delta?: number) => void
  removeFood: (foodKey: string, delta?: number) => void
  setFoodCount: (foodKey: string, count: number) => void
  addMultipleFoods: (entries: { foodKey: string; count: number }[]) => void
  removeFoodEntry: (foodKey: string) => void
  setFoodCounts: (foodCounts: Record<string, number>) => void
  clearFoods: () => void
  setHasHydrated: (hydrated: boolean) => void
}

export const useFoodSelectionStore = create<FoodSelectionState>()(
  persist(
    (set) => ({
      foodCounts: {},
      hasHydrated: false,
      addFood: (foodKey, delta) =>
        set((state) => {
          const currentCount = state.foodCounts[foodKey] || 0
          let next: number
          if (delta === undefined) {
            // Quick + tap snaps fractional portions up to the next whole serving (e.g. 0.5 -> 1, 1.25 -> 2)
            next =
              currentCount > 0 && !Number.isInteger(currentCount)
                ? Math.ceil(currentCount)
                : roundPortionCount(currentCount + 1)
          } else {
            const safeDelta = roundPortionCount(delta)
            if (safeDelta <= 0) return state
            next = roundPortionCount(currentCount + safeDelta)
          }
          return {
            foodCounts: {
              ...state.foodCounts,
              [foodKey]: next
            }
          }
        }),
      removeFood: (foodKey, delta) =>
        set((state) => {
          const currentCount = state.foodCounts[foodKey] || 0
          if (currentCount <= 0) return state
          let next: number
          if (delta === undefined) {
            // Quick - tap snaps fractional portions down to the previous whole serving (e.g. 1.5 -> 1, 0.5 -> 0)
            next = !Number.isInteger(currentCount)
              ? Math.floor(currentCount)
              : roundPortionCount(currentCount - 1)
          } else {
            const safeDelta = roundPortionCount(delta)
            if (safeDelta <= 0) return state
            next = roundPortionCount(currentCount - safeDelta)
          }
          if (next > 0) {
            return {
              foodCounts: {
                ...state.foodCounts,
                [foodKey]: next
              }
            }
          }
          const nextCounts = { ...state.foodCounts }
          delete nextCounts[foodKey]
          return { foodCounts: nextCounts }
        }),
      setFoodCount: (foodKey, count) =>
        set((state) => {
          const safeCount = roundPortionCount(count)
          if (safeCount <= 0) {
            if (!(foodKey in state.foodCounts)) return state
            const nextCounts = { ...state.foodCounts }
            delete nextCounts[foodKey]
            return { foodCounts: nextCounts }
          }
          return {
            foodCounts: {
              ...state.foodCounts,
              [foodKey]: safeCount
            }
          }
        }),
      addMultipleFoods: (entries) =>
        set((state) => {
          if (entries.length === 0) return state
          const nextCounts = { ...state.foodCounts }
          let changed = false
          for (const { foodKey, count } of entries) {
            const safeCount = roundPortionCount(count)
            if (safeCount <= 0) continue
            nextCounts[foodKey] = roundPortionCount((nextCounts[foodKey] || 0) + safeCount)
            changed = true
          }
          return changed ? { foodCounts: nextCounts } : state
        }),
      removeFoodEntry: (foodKey) =>
        set((state) => {
          if (!(foodKey in state.foodCounts)) return state
          const nextCounts = { ...state.foodCounts }
          delete nextCounts[foodKey]
          return { foodCounts: nextCounts }
        }),
      setFoodCounts: (foodCounts) => set({ foodCounts }),
      clearFoods: () => set({ foodCounts: {} }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated })
    }),
    {
      name: 'food-selection-storage',
      version: 2,
      migrate: (persistedState, version) => {
        if (version < 2) {
          return { foodCounts: {} }
        }
        return persistedState as { foodCounts: Record<string, number> }
      },
      skipHydration: true,
      partialize: (state) => ({ foodCounts: state.foodCounts }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      }
    }
  )
)
