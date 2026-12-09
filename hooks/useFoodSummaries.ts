import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { Food, FoodItem, FoodSummary } from '@/lib/types'

async function fetchFoodSummaries(userId: string): Promise<FoodSummary[]> {
  const { data, error } = await supabase
    .from('food_summaries')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (error) throw error
  return data || []
}

function buildFoodSummary(
  userId: string,
  foods: Food[],
  foodCounts: Record<string, number>
): FoodSummary {
  const selectedItems = Object.entries(foodCounts)
    .map(([name, count]): FoodItem | null => {
      const food = foods.find((f) => f.name === name)
      if (!food) return null
      return {
        name,
        count,
        protein: Number(food.protein * count),
        calories: Number(food.calories * count),
        carbs: Number(food.carbs * count)
      }
    })
    .filter((item): item is FoodItem => item !== null)

  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    user_id: userId,
    totalProtein: Number(selectedItems.reduce((total, item) => total + item.protein, 0).toFixed(2)),
    totalCalories: Number(
      selectedItems.reduce((total, item) => total + item.calories, 0).toFixed(2)
    ),
    totalCarbs: Number(selectedItems.reduce((total, item) => total + item.carbs, 0).toFixed(2)),
    foods: selectedItems
  }
}

export function useFoodSummaries(session: Session | null, onSaveSuccess?: () => void) {
  const queryClient = useQueryClient()
  const userId = session?.user?.id

  const summariesQuery = useQuery({
    queryKey: queryKeys.foodSummaries(userId),
    queryFn: () => fetchFoodSummaries(userId!),
    enabled: Boolean(userId)
  })

  const saveSummaryMutation = useMutation({
    mutationFn: async (summaryData: FoodSummary) => {
      const { error } = await supabase.from('food_summaries').insert(summaryData)
      if (error) throw error
      return summaryData
    },
    onMutate: async (summaryData) => {
      const key = queryKeys.foodSummaries(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousSummaries = queryClient.getQueryData<FoodSummary[]>(key)

      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) => [summaryData, ...prev])

      return { previousSummaries }
    },
    onError: (error, _summaryData, context) => {
      console.error('Error saving food summary:', error)
      if (context?.previousSummaries) {
        queryClient.setQueryData(queryKeys.foodSummaries(userId), context.previousSummaries)
      }
      toast.error('Failed to save food summary.')
    },
    onSuccess: () => {
      toast.success('Your daily food summary has been saved.')
      onSaveSuccess?.()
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

      if (Object.keys(foodCounts).length === 0) {
        toast.error('Please select food to save.')
        return
      }

      const summaryData = buildFoodSummary(userId, foods, foodCounts)
      saveSummary(summaryData)
    },
    [userId, saveSummary]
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
