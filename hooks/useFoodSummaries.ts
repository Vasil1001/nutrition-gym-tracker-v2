import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { isSameDay } from 'date-fns'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { Food, FoodSummary } from '@/lib/types'
import { buildSelectedItems, mergeFoodItems, summarizeItems } from '@/lib/food-summary-utils'
import { buildGuestDemoSummaries } from '@/lib/guest-demo-seed'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

const seedingSummaryUsers = new Set<string>()

async function fetchFoodSummaries(userId: string, isAnonymous: boolean): Promise<FoodSummary[]> {
  const { data, error } = await supabase
    .from('food_summaries')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (error) throw error
  const existingSummaries = (data || []) as FoodSummary[]

  const seedKey = `summaries_seeded_${userId}`
  const alreadySeeded = typeof window !== 'undefined' && localStorage.getItem(seedKey) === 'true'

  // Auto-seed 6 realistic past days once for first-time anonymous guest demos
  if (
    isAnonymous &&
    existingSummaries.length === 0 &&
    !alreadySeeded &&
    !seedingSummaryUsers.has(userId)
  ) {
    seedingSummaryUsers.add(userId)
    try {
      const demoSummaries = buildGuestDemoSummaries(userId)
      const { data: seededData, error: seedError } = await supabase
        .from('food_summaries')
        .insert(demoSummaries)
        .select('*')

      if (seedError) {
        console.error('Error seeding guest food summaries:', seedError)
        return []
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem(seedKey, 'true')
      }

      return ((seededData || demoSummaries) as FoodSummary[]).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    } finally {
      seedingSummaryUsers.delete(userId)
    }
  }

  if (existingSummaries.length > 0 && typeof window !== 'undefined') {
    localStorage.setItem(seedKey, 'true')
  }

  return existingSummaries
}

interface SaveSummaryPayload {
  summary: FoodSummary
  isMerge: boolean
}

export function useFoodSummaries(session: Session | null) {
  const queryClient = useQueryClient()
  const userId = session?.user?.id
  const isAnonymous = Boolean(session?.user?.is_anonymous)

  const summariesQuery = useQuery({
    queryKey: queryKeys.foodSummaries(userId),
    queryFn: () => fetchFoodSummaries(userId!, isAnonymous),
    enabled: Boolean(userId)
  })

  const saveSummaryMutation = useMutation({
    mutationFn: async ({ summary, isMerge }: SaveSummaryPayload) => {
      if (isMerge) {
        const { error } = await supabase
          .from('food_summaries')
          .update({
            date: summary.date,
            totalProtein: summary.totalProtein,
            totalCalories: summary.totalCalories,
            totalCarbs: summary.totalCarbs,
            foods: summary.foods
          })
          .eq('id', summary.id)
          .eq('user_id', summary.user_id)
          .select('id')
          .single()

        if (error) throw error
      } else {
        const { error } = await supabase.from('food_summaries').insert(summary)
        if (error) throw error
      }
      return { summary, isMerge }
    },
    onMutate: async ({ summary, isMerge }) => {
      const key = queryKeys.foodSummaries(userId)
      await queryClient.cancelQueries({ queryKey: key })

      const previousSummaries = queryClient.getQueryData<FoodSummary[]>(key)
      const previousFoodCounts = { ...useFoodSelectionStore.getState().foodCounts }

      // Update summary cache and clear daily selection atomically in the same tick
      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) =>
        isMerge
          ? prev.map((item) => (item.id === summary.id ? summary : item))
          : [summary, ...prev]
      )
      useFoodSelectionStore.getState().clearFoods()

      return { previousSummaries, previousFoodCounts }
    },
    onError: (error, _payload, context) => {
      console.error('Error saving food summary:', error)
      if (context?.previousSummaries) {
        queryClient.setQueryData(queryKeys.foodSummaries(userId), context.previousSummaries)
      }
      if (context?.previousFoodCounts) {
        useFoodSelectionStore.getState().setFoodCounts(context.previousFoodCounts)
      }
      toast.error('Failed to save food summary.')
    },
    onSuccess: ({ isMerge }) => {
      toast.success(
        isMerge ? "Added to today's food summary." : 'Your daily food summary has been saved.'
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foodSummaries(userId) })
    }
  })

  const deleteSummaryMutation = useMutation({
    mutationFn: async (summaryId: string) => {
      if (!userId) throw new Error('No user session found.')

      const { error } = await supabase
        .from('food_summaries')
        .delete()
        .eq('id', summaryId)
        .eq('user_id', userId)

      if (error) throw error
      return summaryId
    },
    onMutate: async (summaryId) => {
      const key = queryKeys.foodSummaries(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousSummaries = queryClient.getQueryData<FoodSummary[]>(key)

      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) =>
        prev.filter((summary) => summary.id !== summaryId)
      )

      return { previousSummaries }
    },
    onError: (error, _summaryId, context) => {
      console.error('Error deleting summary:', error)
      if (context?.previousSummaries) {
        queryClient.setQueryData(queryKeys.foodSummaries(userId), context.previousSummaries)
      }
      toast.error('Failed to delete food summary')
    },
    onSuccess: () => {
      toast.success('Food summary deleted')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foodSummaries(userId) })
    }
  })

  const { mutate: saveSummary, isPending: isSavingSummary } = saveSummaryMutation
  const { mutate: deleteSummary } = deleteSummaryMutation

  const saveFoodSummary = useCallback(
    (foods: Food[], foodCounts: Record<string, number>) => {
      if (!userId) {
        toast.error('No user session found.')
        return
      }

      const incomingItems = buildSelectedItems(foods, foodCounts)
      if (incomingItems.length === 0) {
        toast.error('Please select food to save.')
        return
      }

      const now = new Date()
      const currentSummaries =
        queryClient.getQueryData<FoodSummary[]>(queryKeys.foodSummaries(userId)) ?? []
      const existingToday = currentSummaries.find((s) => isSameDay(new Date(s.date), now))

      if (existingToday) {
        const mergedFoods = mergeFoodItems(existingToday.foods || [], incomingItems)
        const totals = summarizeItems(mergedFoods)
        saveSummary({
          isMerge: true,
          summary: {
            ...existingToday,
            date: now.toISOString(),
            ...totals,
            foods: mergedFoods
          }
        })
      } else {
        const totals = summarizeItems(incomingItems)
        saveSummary({
          isMerge: false,
          summary: {
            id: crypto.randomUUID(),
            date: now.toISOString(),
            user_id: userId,
            ...totals,
            foods: incomingItems
          }
        })
      }
    },
    [userId, queryClient, saveSummary]
  )

  const deleteFoodSummary = useCallback(
    (summaryId: string) => {
      if (!userId) return
      deleteSummary(summaryId)
    },
    [userId, deleteSummary]
  )

  return {
    summaries: summariesQuery.data ?? [],
    isLoadingSummaries: summariesQuery.isLoading,
    isSavingSummary,
    saveFoodSummary,
    deleteFoodSummary
  }
}
