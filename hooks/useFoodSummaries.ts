import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { format } from 'date-fns'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { Food, FoodItem, FoodSummary } from '@/lib/types'
import {
  buildSelectedItems,
  consolidateSameDaySummaries,
  isSameSummaryDay,
  mergeFoodItems,
  parseSummaryDate,
  resolveSummaryTargetDate,
  summarizeItems
} from '@/lib/food-summary-utils'
import { buildGuestDemoSummaries } from '@/lib/guest-demo-seed'
import { showUndoToast } from '@/components/ui/undo-toast'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

function sortSummariesNewestFirst(items: FoodSummary[]): FoodSummary[] {
  return [...items].sort(
    (a, b) => parseSummaryDate(b.date).getTime() - parseSummaryDate(a.date).getTime()
  )
}

const seedingSummaryUsers = new Set<string>()
const consolidatingSummaryUsers = new Set<string>()

async function persistSummaryConsolidation(
  userId: string,
  merged: FoodSummary,
  duplicateIds: string[]
) {
  const { error: updateError } = await supabase
    .from('food_summaries')
    .update({
      date: merged.date,
      totalProtein: merged.totalProtein,
      totalCalories: merged.totalCalories,
      totalCarbs: merged.totalCarbs,
      foods: merged.foods
    })
    .eq('id', merged.id)
    .eq('user_id', userId)
    .select('id')
    .single()

  if (updateError) throw updateError

  for (const duplicateId of duplicateIds) {
    const { error: deleteError } = await supabase
      .from('food_summaries')
      .delete()
      .eq('id', duplicateId)
      .eq('user_id', userId)

    if (deleteError) {
      console.error('Error removing duplicate same-day summary:', deleteError)
    }
  }
}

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
        (a, b) => parseSummaryDate(b.date).getTime() - parseSummaryDate(a.date).getTime()
      )
    } finally {
      seedingSummaryUsers.delete(userId)
    }
  }

  if (existingSummaries.length > 0 && typeof window !== 'undefined') {
    localStorage.setItem(seedKey, 'true')
  }

  // Collapse any legacy/race duplicate rows on the same calendar day into 1 card
  const { consolidated, merges } = consolidateSameDaySummaries(existingSummaries)
  if (merges.length > 0 && !consolidatingSummaryUsers.has(userId)) {
    consolidatingSummaryUsers.add(userId)
    try {
      for (const { merged, duplicateIds } of merges) {
        try {
          await persistSummaryConsolidation(userId, merged, duplicateIds)
        } catch (consolidateError) {
          console.error('Error consolidating duplicate same-day summaries:', consolidateError)
        }
      }
    } finally {
      consolidatingSummaryUsers.delete(userId)
    }
  }

  return consolidated
}

interface SaveSummaryPayload {
  summary: FoodSummary
  incomingItems: FoodItem[]
  isMerge: boolean
  duplicateIds: string[]
  hadCachedSummaries: boolean
  isToday: boolean
  dateLabel: string
  onSaved?: () => void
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
    mutationFn: async ({
      summary,
      incomingItems,
      isMerge,
      duplicateIds,
      hadCachedSummaries,
      isToday,
      dateLabel
    }: SaveSummaryPayload) => {
      if (isMerge) {
        await persistSummaryConsolidation(summary.user_id, summary, duplicateIds)
        return { summary, isMerge: true, isToday, dateLabel }
      }

      // If the cache wasn't hydrated yet, verify against Supabase before inserting
      // so we never create a duplicate card for the same calendar day.
      if (!hadCachedSummaries) {
        const { data: latestRows } = await supabase
          .from('food_summaries')
          .select('*')
          .eq('user_id', summary.user_id)
          .order('date', { ascending: false })

        const remoteSameDay = ((latestRows || []) as FoodSummary[]).filter((row) =>
          isSameSummaryDay(row.date, summary.date)
        )

        if (remoteSameDay.length > 0) {
          const [primary, ...extraRows] = remoteSameDay
          let combinedFoods: FoodItem[] = []
          for (let i = remoteSameDay.length - 1; i >= 0; i -= 1) {
            combinedFoods = mergeFoodItems(combinedFoods, remoteSameDay[i].foods || [])
          }
          combinedFoods = mergeFoodItems(combinedFoods, incomingItems)
          const totals = summarizeItems(combinedFoods)
          const mergedSummary: FoodSummary = {
            ...primary,
            date: summary.date,
            ...totals,
            foods: combinedFoods
          }

          await persistSummaryConsolidation(
            summary.user_id,
            mergedSummary,
            extraRows.map((row) => row.id)
          )
          return { summary: mergedSummary, isMerge: true, isToday, dateLabel }
        }
      }

      const { error } = await supabase.from('food_summaries').insert(summary)
      if (error) throw error
      return { summary, isMerge: false, isToday, dateLabel }
    },
    onMutate: async ({ summary, isMerge, duplicateIds }) => {
      const key = queryKeys.foodSummaries(userId)
      await queryClient.cancelQueries({ queryKey: key })

      const previousSummaries = queryClient.getQueryData<FoodSummary[]>(key)
      const previousFoodCounts = { ...useFoodSelectionStore.getState().foodCounts }
      const duplicateIdSet = new Set(duplicateIds)

      // Update summary cache and clear daily selection atomically in the same tick
      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) => {
        if (isMerge) {
          return sortSummariesNewestFirst(
            prev
              .filter((item) => !duplicateIdSet.has(item.id))
              .map((item) => (item.id === summary.id ? summary : item))
          )
        }
        return sortSummariesNewestFirst([summary, ...prev])
      })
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
    onSuccess: ({ isMerge, isToday, dateLabel }, payload) => {
      payload.onSaved?.()
      if (isToday) {
        toast.success(
          isMerge ? "Added to today's food summary." : 'Your daily food summary has been saved.'
        )
      } else {
        toast.success(
          isMerge
            ? `Added to ${dateLabel} food summary.`
            : `Saved food summary for ${dateLabel}.`
        )
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foodSummaries(userId) })
    }
  })

  const restoreSummaryMutation = useMutation({
    mutationFn: async (summary: FoodSummary) => {
      if (!userId) throw new Error('No user session found.')

      const row: FoodSummary = {
        id: summary.id,
        user_id: userId,
        date: summary.date,
        totalProtein: summary.totalProtein,
        totalCalories: summary.totalCalories,
        totalCarbs: summary.totalCarbs,
        foods: summary.foods
      }

      const { error } = await supabase.from('food_summaries').insert(row)
      if (error) throw error
      return row
    },
    onMutate: async (summary) => {
      const key = queryKeys.foodSummaries(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousSummaries = queryClient.getQueryData<FoodSummary[]>(key)

      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) => {
        if (prev.some((item) => item.id === summary.id)) return prev
        return sortSummariesNewestFirst([summary, ...prev])
      })

      return { previousSummaries }
    },
    onError: (error, _summary, context) => {
      console.error('Error restoring summary:', error)
      if (context?.previousSummaries) {
        queryClient.setQueryData(queryKeys.foodSummaries(userId), context.previousSummaries)
      }
      toast.error('Failed to restore food summary')
    },
    onSuccess: () => {
      toast.success('Food summary restored')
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
      const deletedSummary = previousSummaries?.find((summary) => summary.id === summaryId)

      queryClient.setQueryData<FoodSummary[]>(key, (prev = []) =>
        prev.filter((summary) => summary.id !== summaryId)
      )

      return { previousSummaries, deletedSummary }
    },
    onError: (error, _summaryId, context) => {
      console.error('Error deleting summary:', error)
      if (context?.previousSummaries) {
        queryClient.setQueryData(queryKeys.foodSummaries(userId), context.previousSummaries)
      }
      toast.error('Failed to delete food summary')
    },
    onSuccess: (_summaryId, _vars, context) => {
      const deleted = context?.deletedSummary
      if (deleted) {
        const label = format(parseSummaryDate(deleted.date), 'MMM d')
        showUndoToast(`Deleted ${label} summary`, () => {
          restoreSummaryMutation.mutate(deleted)
        })
      } else {
        toast.success('Food summary deleted')
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foodSummaries(userId) })
    }
  })

  const { mutate: saveSummary, isPending: isSavingSummary } = saveSummaryMutation
  const { mutate: deleteSummary } = deleteSummaryMutation

  const saveFoodSummary = useCallback(
    (
      foods: Food[],
      foodCounts: Record<string, number>,
      targetDate?: string | Date,
      options?: { onSaved?: () => void }
    ) => {
      if (!userId) {
        toast.error('No user session found.')
        return
      }
      if (isSavingSummary) return

      const incomingItems = buildSelectedItems(foods, foodCounts)
      if (incomingItems.length === 0) {
        toast.error('Please select food to save.')
        return
      }

      const resolved = resolveSummaryTargetDate(targetDate)
      const cachedSummaries = queryClient.getQueryData<FoodSummary[]>(
        queryKeys.foodSummaries(userId)
      )
      const currentSummaries = cachedSummaries ?? []
      const sameDayRows = currentSummaries.filter((s) => isSameSummaryDay(s.date, resolved.iso))

      if (sameDayRows.length > 0) {
        const [primary, ...extraRows] = sameDayRows
        let mergedFoods: FoodItem[] = []
        for (let i = sameDayRows.length - 1; i >= 0; i -= 1) {
          mergedFoods = mergeFoodItems(mergedFoods, sameDayRows[i].foods || [])
        }
        mergedFoods = mergeFoodItems(mergedFoods, incomingItems)
        const totals = summarizeItems(mergedFoods)
        saveSummary({
          isMerge: true,
          incomingItems,
          duplicateIds: extraRows.map((row) => row.id),
          hadCachedSummaries: cachedSummaries !== undefined,
          isToday: resolved.isToday,
          dateLabel: resolved.shortLabel,
          onSaved: options?.onSaved,
          summary: {
            ...primary,
            date: resolved.iso,
            ...totals,
            foods: mergedFoods
          }
        })
      } else {
        const totals = summarizeItems(incomingItems)
        saveSummary({
          isMerge: false,
          incomingItems,
          duplicateIds: [],
          hadCachedSummaries: cachedSummaries !== undefined,
          isToday: resolved.isToday,
          dateLabel: resolved.shortLabel,
          onSaved: options?.onSaved,
          summary: {
            id: crypto.randomUUID(),
            date: resolved.iso,
            user_id: userId,
            ...totals,
            foods: incomingItems
          }
        })
      }
    },
    [userId, isSavingSummary, queryClient, saveSummary]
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
