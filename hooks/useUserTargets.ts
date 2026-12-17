import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { SavedTargets } from '@/lib/types'
import { buildGuestDemoTargets } from '@/lib/guest-demo-seed'

const DEFAULT_TARGETS: SavedTargets = {
  calories: { target: 2000, current: 0 },
  protein: { target: 150, current: 0 },
  carbs: { target: 250, current: 0 }
}

interface TargetsQueryResult {
  targets: SavedTargets
  hasSavedTargets: boolean
}

const seedingTargetUsers = new Set<string>()
const failedTargetSeedUsers = new Set<string>()

function buildTargetRow(userId: string, targets: SavedTargets) {
  return {
    user_id: userId,
    bmi: targets.bmi,
    bmi_position: targets.bmiPosition,
    bmi_status: targets.bmiStatus,
    calories_target: Math.round(targets.calories.target),
    protein_target: Math.round(targets.protein.target),
    carbs_target: Math.round(targets.carbs.target),
    underweight_max: targets.underweightMax,
    normal_max: targets.normalMax,
    overweight_max: targets.overweightMax,
    height_cm: targets.heightCm !== undefined ? Math.round(targets.heightCm) : undefined,
    weight_kg: targets.weightKg !== undefined ? Math.round(targets.weightKg) : undefined,
    updated_at: new Date().toISOString()
  }
}

async function fetchUserTargets(userId: string, isAnonymous: boolean): Promise<TargetsQueryResult> {
  const { data, error } = await supabase
    .from('user_targets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw error
  }

  const seedKey = `targets_seeded_${userId}`
  const alreadySeeded = typeof window !== 'undefined' && localStorage.getItem(seedKey) === 'true'

  if (!data) {
    // Auto-seed realistic targets once for first-time anonymous guest demos
    if (
      isAnonymous &&
      !alreadySeeded &&
      !seedingTargetUsers.has(userId) &&
      !failedTargetSeedUsers.has(userId)
    ) {
      seedingTargetUsers.add(userId)
      try {
        const guestTargets = buildGuestDemoTargets()
        const { error: seedError } = await supabase
          .from('user_targets')
          .insert(buildTargetRow(userId, guestTargets))

        if (seedError) {
          failedTargetSeedUsers.add(userId)
          console.error('Error seeding guest targets:', seedError)
          return { targets: guestTargets, hasSavedTargets: false }
        }

        if (typeof window !== 'undefined') {
          localStorage.setItem(seedKey, 'true')
        }
        return { targets: guestTargets, hasSavedTargets: true }
      } finally {
        seedingTargetUsers.delete(userId)
      }
    }

    if (isAnonymous && failedTargetSeedUsers.has(userId)) {
      return { targets: buildGuestDemoTargets(), hasSavedTargets: false }
    }

    return { targets: DEFAULT_TARGETS, hasSavedTargets: false }
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(seedKey, 'true')
  }

  return {
    hasSavedTargets: true,
    targets: {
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
}

/**
 * Custom hook to manage user nutrition targets with Supabase + TanStack Query.
 * Shared across RightPanel, StickyTotalsBar, FoodHistoryCards, and ProteinChart via the same query key.
 */
const useUserTargets = (session: Session | null) => {
  const queryClient = useQueryClient()
  const userId = session?.user?.id
  const isAnonymous = Boolean(session?.user?.is_anonymous)

  const targetsQuery = useQuery({
    queryKey: queryKeys.userTargets(userId),
    queryFn: () => fetchUserTargets(userId!, isAnonymous),
    enabled: Boolean(userId)
  })

  const updateTargetsMutation = useMutation({
    mutationFn: async (newTargets: SavedTargets) => {
      if (!userId) return newTargets

      const targetData = buildTargetRow(userId, newTargets)

      const { data: existingData, error: checkError } = await supabase
        .from('user_targets')
        .select('id')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (checkError) {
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
      const previousResult = queryClient.getQueryData<TargetsQueryResult>(key)

      queryClient.setQueryData<TargetsQueryResult>(key, {
        targets: newTargets,
        hasSavedTargets: true
      })

      return { previousResult }
    },
    onError: (error, _newTargets, context) => {
      console.error('Error updating user targets:', error)
      if (context?.previousResult) {
        queryClient.setQueryData(queryKeys.userTargets(userId), context.previousResult)
      }
      toast.error('Failed to save nutrition targets')
    },
    onSuccess: () => {
      toast.success('Daily nutrition targets saved')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userTargets(userId) })
    }
  })

  return {
    targets: targetsQuery.data?.targets ?? DEFAULT_TARGETS,
    hasSavedTargets: targetsQuery.data?.hasSavedTargets ?? false,
    isLoading: targetsQuery.isLoading,
    updateTargets: updateTargetsMutation.mutate,
    isUpdating: updateTargetsMutation.isPending
  }
}

export { useUserTargets }
