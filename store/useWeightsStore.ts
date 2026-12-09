import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Weight } from '@/lib/types'

interface WeightsState {
  weights: Weight[]
  hasHydrated: boolean
  addWeight: (weight: Weight) => void
  clearWeights: () => void
  setHasHydrated: (hydrated: boolean) => void
}

export const useWeightsStore = create<WeightsState>()(
  persist(
    (set) => ({
      weights: [],
      hasHydrated: false,
      addWeight: (weight) =>
        set((state) => ({
          weights: [...state.weights, weight]
        })),
      clearWeights: () => set({ weights: [] }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated })
    }),
    {
      name: 'weights-storage',
      skipHydration: true,
      partialize: (state) => ({ weights: state.weights }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      }
    }
  )
)
