import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FoodSelectionState {
  foodCounts: Record<string, number>
  hasHydrated: boolean
  addFood: (foodName: string) => void
  removeFood: (foodName: string) => void
  removeFoodEntry: (foodName: string) => void
  setFoodCounts: (foodCounts: Record<string, number>) => void
  clearFoods: () => void
  setHasHydrated: (hydrated: boolean) => void
}

export const useFoodSelectionStore = create<FoodSelectionState>()(
  persist(
    (set) => ({
      foodCounts: {},
      hasHydrated: false,
      addFood: (foodName) =>
        set((state) => ({
          foodCounts: {
            ...state.foodCounts,
            [foodName]: (state.foodCounts[foodName] || 0) + 1
          }
        })),
      removeFood: (foodName) =>
        set((state) => {
          const currentCount = state.foodCounts[foodName] || 0
          if (currentCount > 1) {
            return {
              foodCounts: {
                ...state.foodCounts,
                [foodName]: currentCount - 1
              }
            }
          }
          const nextCounts = { ...state.foodCounts }
          delete nextCounts[foodName]
          return { foodCounts: nextCounts }
        }),
      removeFoodEntry: (foodName) =>
        set((state) => {
          if (!(foodName in state.foodCounts)) return state
          const nextCounts = { ...state.foodCounts }
          delete nextCounts[foodName]
          return { foodCounts: nextCounts }
        }),
      setFoodCounts: (foodCounts) => set({ foodCounts }),
      clearFoods: () => set({ foodCounts: {} }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated })
    }),
    {
      name: 'food-selection-storage',
      skipHydration: true,
      partialize: (state) => ({ foodCounts: state.foodCounts }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      }
    }
  )
)
