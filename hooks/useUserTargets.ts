import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { SavedTargets } from '@/lib/types'

const DEFAULT_TARGETS: SavedTargets = {
  calories: { target: 2000, current: 0 },
  protein: { target: 150, current: 0 },
  carbs: { target: 250, current: 0 }
}

async function fetchUserTargets(userId: string): Promise<SavedTargets> {
  const { data, error } = await supabase
    .from('user_targets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw error
  }

  if (!data) {
    return DEFAULT_TARGETS
  }

  return {
    calories: { target: data.calories_target, current: 0 },
    protein: { target: data.protein_target, current: 0 },
    carbs: { target: data.carbs_target, current: 0 },
    bmi: data.bmi,
    bmiPosition: data.bmi_position,
    bmiStatus: data.bmi_status,
    underweightMax: data.underweight_max,
    normalMax: data.normal_max,
    overweightMax: data.overweight_max,
    heightCm: data.height_cm,
    weightKg: data.weight_kg
  }
}

/**
 * Custom hook to manage user nutrition targets with Supabase + TanStack Query.
 * Shared across RightPanel, FoodHistoryCards, and ProteinChart via the same query key.
 */
const useUserTargets = (session: Session | null) => {
  const queryClient = useQueryClient()
  const userId = session?.user?.id

  const targetsQuery = useQuery({
    queryKey: queryKeys.userTargets(userId),
    queryFn: () => fetchUserTargets(userId!),
    enabled: Boolean(userId)
  })

  const updateTargetsMutation = useMutation({
    mutationFn: async (newTargets: SavedTargets) => {
      if (!userId) return newTargets

      const targetData = {
        user_id: userId,
        bmi: newTargets.bmi,
        bmi_position: newTargets.bmiPosition,
        bmi_status: newTargets.bmiStatus,
        calories_target: newTargets.calories.target,
        protein_target: newTargets.protein.target,
        carbs_target: newTargets.carbs.target,
        underweight_max: newTargets.underweightMax,
        normal_max: newTargets.normalMax,
        overweight_max: newTargets.overweightMax,
        height_cm: newTargets.heightCm,
        weight_kg: newTargets.weightKg,
        updated_at: new Date()
      }

      const { data: existingData, error: checkError } = await supabase
        .from('user_targets')
        .select('id')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError
      }

      const result = existingData
        ? await supabase.from('user_targets').update(targetData).eq('id', existingData.id)
        : await supabase.from('user_targets').insert(targetData)

      if (result.error) throw result.error
      return newTargets
    },
    onMutate: async (newTargets) => {
      const key = queryKeys.userTargets(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousTargets = queryClient.getQueryData<SavedTargets>(key)

      queryClient.setQueryData<SavedTargets>(key, newTargets)

      return { previousTargets }
    },
    onError: (error, _newTargets, context) => {
      console.error('Error updating user targets:', error)
      if (context?.previousTargets) {
        queryClient.setQueryData(queryKeys.userTargets(userId), context.previousTargets)
      }
      toast.error('Failed to save nutrition targets')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userTargets(userId) })
    }
  })

  return {
    targets: targetsQuery.data ?? DEFAULT_TARGETS,
    isLoading: targetsQuery.isLoading,
    updateTargets: updateTargetsMutation.mutate,
    isUpdating: updateTargetsMutation.isPending
  }
}

export { useUserTargets }
