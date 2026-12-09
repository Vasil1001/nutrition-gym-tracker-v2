import type { QueryClient } from '@tanstack/react-query'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { useWeightsStore } from '@/store/useWeightsStore'

const LEGACY_STORAGE_KEYS = ['foodCounts', 'nutritionTargets', 'bmiData', 'bmiFormData'] as const

export function clearUserClientState(queryClient: QueryClient) {
  queryClient.clear()
  useFoodSelectionStore.getState().clearFoods()
  useFoodSelectionStore.persist.clearStorage()
  useWeightsStore.getState().clearWeights()
  useWeightsStore.persist.clearStorage()

  if (typeof window !== 'undefined') {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key)
    }
  }
}
