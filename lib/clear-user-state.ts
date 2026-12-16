import type { QueryClient } from '@tanstack/react-query'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

const LEGACY_STORAGE_KEYS = ['foodCounts', 'nutritionTargets', 'bmiData', 'bmiFormData'] as const

export function clearUserClientState(queryClient: QueryClient) {
  queryClient.clear()
  useFoodSelectionStore.getState().clearFoods()
  useFoodSelectionStore.persist.clearStorage()

  if (typeof window !== 'undefined') {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key)
    }
  }
}
