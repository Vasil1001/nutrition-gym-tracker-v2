import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { isSameDay } from 'date-fns'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { Food, FoodItem, FoodSummary } from '@/lib/types'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

async function fetchFoodSummaries(userId: string): Promise<FoodSummary[]> {
  const { data, error } = await supabase
    .from('food_summaries')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (error) throw error
  return data || []
}

function buildSelectedItems(foods: Food[], foodCounts: Record<string, number>): FoodItem[] {
  return Object.entries(foodCounts)
    .map(([name, count]): FoodItem | null => {
      const food = foods.find((f) => f.name === name)
      if (!food) return null
      return {
        name,
        count,
        protein: Number((food.protein * count).toFixed(2)),
        calories: Number((food.calories * count).toFixed(2)),
        carbs: Number((food.carbs * count).toFixed(2))
      }
    })
    .filter((item): item is FoodItem => item !== null)
}

function mergeFoodItems(existing: FoodItem[], incoming: FoodItem[]): FoodItem[] {
  const merged = new Map<string, FoodItem>()

  for (const item of existing) {
    merged.set(item.name, { ...item })
  }

  for (const item of incoming) {
    const prev = merged.get(item.name)
    if (prev) {
      merged.set(item.name, {
        name: item.name,
        count: prev.count + item.count,
        protein: Number((prev.protein + item.protein).toFixed(2)),
        calories: Number((prev.calories + item.calories).toFixed(2)),
        carbs: Number((prev.carbs + item.carbs).toFixed(2))
      })
    } else {
      merged.set(item.name, { ...item })
    }
  }

  return Array.from(merged.values())
}

function summarizeItems(items: FoodItem[]) {
  return {
    totalProtein: Number(items.reduce((total, item) => total + item.protein, 0).toFixed(2)),
    totalCalories: Number(items.reduce((total, item) => total + item.calories, 0).toFixed(2)),
    totalCarbs: Number(items.reduce((total, item) => total + item.carbs, 0).toFixed(2))
  }
}

interface SaveSummaryPayload {
  summary: FoodSummary
  isMerge: boolean
}

export function useFoodSummaries(session: Session | null) {
  const queryClient = useQueryClient()
  const userId = session?.user?.id

  const summariesQuery = useQuery({
    queryKey: queryKeys.foodSummaries(userId),
    queryFn: () => fetchFoodSummaries(userId!),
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
