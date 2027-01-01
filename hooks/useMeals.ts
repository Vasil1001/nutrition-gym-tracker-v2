import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { toast } from 'react-hot-toast'
import { showUndoToast } from '@/components/ui/undo-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { buildGuestDemoMeals } from '@/lib/guest-demo-seed'
import type { NewMealPayload } from '@/lib/meal-utils'
import type { Food, MealItem, SavedMeal } from '@/lib/types'

export interface UpdateMealInput {
  id: string
  name: string
  items: MealItem[]
  totalProtein: number
  totalCalories: number
  totalCarbs: number
}

const seedingMealUsers = new Set<string>()

function isMealsTableMissingError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const err = error as { code?: string; message?: string; details?: string }
  if (err.code === '42P01' || err.code === 'PGRST205') return true
  const combined = `${err.message ?? ''} ${err.details ?? ''}`.toLowerCase()
  return (
    combined.includes('public.meals') ||
    (combined.includes('meals') &&
      (combined.includes('does not exist') || combined.includes('could not find the table')))
  )
}

interface FetchMealsResult {
  meals: SavedMeal[]
  tableMissing: boolean
}

async function fetchUserMeals(
  userId: string,
  isAnonymous: boolean,
  foods: Food[]
): Promise<FetchMealsResult> {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    if (isMealsTableMissingError(error)) {
      return { meals: [], tableMissing: true }
    }
    throw error
  }

  const existingMeals = (data || []) as SavedMeal[]
  const seedKey = `meals_seeded_${userId}`
  const alreadySeeded = typeof window !== 'undefined' && localStorage.getItem(seedKey) === 'true'

  if (
    isAnonymous &&
    existingMeals.length === 0 &&
    !alreadySeeded &&
    foods.length > 0 &&
    !seedingMealUsers.has(userId)
  ) {
    seedingMealUsers.add(userId)
    try {
      const demoMeals = buildGuestDemoMeals(userId, foods)
      if (demoMeals.length === 0) return { meals: [], tableMissing: false }

      const { data: seededData, error: seedError } = await supabase
        .from('meals')
        .insert(demoMeals)
        .select('*')

      if (seedError) {
        if (isMealsTableMissingError(seedError)) {
          return { meals: [], tableMissing: true }
        }
        console.error('Error seeding guest demo meals:', seedError)
        return { meals: [], tableMissing: false }
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem(seedKey, 'true')
      }

      return {
        meals: (seededData || demoMeals) as SavedMeal[],
        tableMissing: false
      }
    } finally {
      seedingMealUsers.delete(userId)
    }
  }

  if (existingMeals.length > 0 && typeof window !== 'undefined') {
    localStorage.setItem(seedKey, 'true')
  }

  return { meals: existingMeals, tableMissing: false }
}

export function useMeals(
  session: Session | null,
  foods: Food[],
  isLoadingFoods = false
) {
  const queryClient = useQueryClient()
  const userId = session?.user?.id
  const isAnonymous = Boolean(session?.user?.is_anonymous)

  const mealsQuery = useQuery({
    queryKey: queryKeys.meals(userId),
    queryFn: () => fetchUserMeals(userId!, isAnonymous, foods),
    enabled: Boolean(userId) && (!isAnonymous || !isLoadingFoods)
  })

  useEffect(() => {
    if (
      !userId ||
      !isAnonymous ||
      isLoadingFoods ||
      foods.length === 0 ||
      !mealsQuery.data ||
      mealsQuery.data.meals.length > 0 ||
      mealsQuery.data.tableMissing ||
      typeof window === 'undefined' ||
      localStorage.getItem(`meals_seeded_${userId}`) === 'true'
    ) {
      return
    }
    void queryClient.invalidateQueries({ queryKey: queryKeys.meals(userId) })
  }, [userId, isAnonymous, isLoadingFoods, foods.length, mealsQuery.data, queryClient])

  const createMealMutation = useMutation({
    mutationFn: async (payload: NewMealPayload) => {
      if (!userId) throw new Error('You must be logged in to save a meal')
      if (payload.items.length === 0) throw new Error('Select at least one food to save a meal')

      const now = new Date().toISOString()
      const mealRow: SavedMeal = {
        id: crypto.randomUUID(),
        user_id: userId,
        ...payload,
        created_at: now,
        updated_at: now
      }

      const { data, error } = await supabase.from('meals').insert(mealRow).select('*').single()
      if (error) {
        if (isMealsTableMissingError(error)) {
          throw new Error(
            'The meals table is not set up in Supabase yet. Run section 4 of supabase/schema.sql first.'
          )
        }
        throw error
      }
      return data as SavedMeal
    },
    onSuccess: (createdMeal) => {
      const key = queryKeys.meals(userId)
      queryClient.setQueryData<FetchMealsResult>(key, (prev) => ({
        meals: [createdMeal, ...(prev?.meals ?? [])],
        tableMissing: false
      }))
      toast.success(`Saved meal "${createdMeal.name}"`)
      queryClient.invalidateQueries({ queryKey: key })
    },
    onError: (error) => {
      console.error('Error creating meal:', error)
    }
  })

  const updateMealMutation = useMutation({
    mutationFn: async (input: UpdateMealInput) => {
      if (!userId) throw new Error('You must be logged in to update a meal')

      const trimmedName = input.name.trim()
      if (!trimmedName) throw new Error('Meal name cannot be empty')
      if (input.items.length === 0) throw new Error('A meal must include at least one food')

      const patch = {
        name: trimmedName,
        items: input.items,
        totalProtein: input.totalProtein,
        totalCalories: input.totalCalories,
        totalCarbs: input.totalCarbs,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('meals')
        .update(patch)
        .eq('id', input.id)
        .eq('user_id', userId)
        .select('*')
        .single()

      if (error) throw error
      return data as SavedMeal
    },
    onMutate: async (input) => {
      const key = queryKeys.meals(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<FetchMealsResult>(key)

      queryClient.setQueryData<FetchMealsResult>(key, (prev) =>
        prev
          ? {
              ...prev,
              meals: prev.meals.map((meal) =>
                meal.id === input.id
                  ? {
                      ...meal,
                      name: input.name.trim(),
                      items: input.items,
                      totalProtein: input.totalProtein,
                      totalCalories: input.totalCalories,
                      totalCarbs: input.totalCarbs
                    }
                  : meal
              )
            }
          : prev
      )

      return { previous }
    },
    onError: (error, _input, context) => {
      console.error('Error updating meal:', error)
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.meals(userId), context.previous)
      }
      toast.error('Failed to update meal')
    },
    onSuccess: (updatedMeal) => {
      const key = queryKeys.meals(userId)
      queryClient.setQueryData<FetchMealsResult>(key, (prev) =>
        prev
          ? {
              ...prev,
              meals: prev.meals.map((meal) => (meal.id === updatedMeal.id ? updatedMeal : meal))
            }
          : prev
      )
      toast.success('Meal updated')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals(userId) })
    }
  })

  const restoreMealMutation = useMutation({
    mutationFn: async ({ meal }: { meal: SavedMeal; index: number }) => {
      if (!userId) throw new Error('You must be logged in to restore a meal')

      const row: SavedMeal = {
        id: meal.id,
        user_id: userId,
        name: meal.name,
        items: meal.items,
        totalProtein: meal.totalProtein,
        totalCalories: meal.totalCalories,
        totalCarbs: meal.totalCarbs,
        ...(meal.created_at ? { created_at: meal.created_at } : {}),
        ...(meal.updated_at ? { updated_at: meal.updated_at } : {})
      }

      const { data, error } = await supabase.from('meals').insert(row).select('*').single()
      if (error) throw error
      return data as SavedMeal
    },
    onMutate: async ({ meal, index }) => {
      const key = queryKeys.meals(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<FetchMealsResult>(key)

      queryClient.setQueryData<FetchMealsResult>(key, (prev) => {
        const list = prev?.meals ?? []
        if (list.some((m) => m.id === meal.id)) return prev
        const next = [...list]
        const insertAt = Math.max(0, Math.min(index, next.length))
        next.splice(insertAt, 0, meal)
        return { meals: next, tableMissing: false }
      })

      return { previous }
    },
    onError: (error, _vars, context) => {
      console.error('Error restoring meal:', error)
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.meals(userId), context.previous)
      }
      toast.error('Failed to restore meal')
    },
    onSuccess: (restoredMeal) => {
      const key = queryKeys.meals(userId)
      queryClient.setQueryData<FetchMealsResult>(key, (prev) =>
        prev
          ? {
              ...prev,
              meals: prev.meals.map((m) => (m.id === restoredMeal.id ? restoredMeal : m))
            }
          : prev
      )
      toast.success(`Restored "${restoredMeal.name}"`)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals(userId) })
    }
  })

  const deleteMealMutation = useMutation({
    mutationFn: async (mealId: string) => {
      if (!userId) throw new Error('You must be logged in to delete a meal')

      const { error } = await supabase
        .from('meals')
        .delete()
        .eq('id', mealId)
        .eq('user_id', userId)

      if (error) throw error
      return mealId
    },
    onMutate: async (mealId) => {
      const key = queryKeys.meals(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<FetchMealsResult>(key)
      const deletedIndex = previous?.meals.findIndex((meal) => meal.id === mealId) ?? -1
      const deletedMeal = deletedIndex >= 0 ? previous?.meals[deletedIndex] : undefined

      queryClient.setQueryData<FetchMealsResult>(key, (prev) =>
        prev
          ? {
              ...prev,
              meals: prev.meals.filter((meal) => meal.id !== mealId)
            }
          : prev
      )

      return { previous, deletedMeal, deletedIndex }
    },
    onError: (error, _mealId, context) => {
      console.error('Error deleting meal:', error)
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.meals(userId), context.previous)
      }
      toast.error('Failed to delete meal')
    },
    onSuccess: (_mealId, _vars, context) => {
      const deletedMeal = context?.deletedMeal
      if (deletedMeal) {
        const index = Math.max(0, context?.deletedIndex ?? 0)
        showUndoToast(`Deleted "${deletedMeal.name}"`, () => {
          restoreMealMutation.mutate({ meal: deletedMeal, index })
        })
      } else {
        toast.success('Meal deleted')
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals(userId) })
    }
  })

  return {
    meals: mealsQuery.data?.meals ?? [],
    isLoadingMeals: mealsQuery.isLoading,
    isMealsTableMissing: mealsQuery.data?.tableMissing ?? false,
    createMeal: createMealMutation.mutateAsync,
    isCreatingMeal: createMealMutation.isPending,
    updateMeal: updateMealMutation.mutateAsync,
    isUpdatingMeal: updateMealMutation.isPending,
    deleteMeal: deleteMealMutation.mutate,
    isDeletingMeal: deleteMealMutation.isPending
  }
}
