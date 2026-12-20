import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Session } from '@supabase/supabase-js'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { queryKeys } from '@/lib/query-keys'
import { Food } from '@/lib/types'
import { defaultFoods } from '@/lib/foods'

const seedingUsers = new Set<string>()

async function fetchUserFoods(userId: string): Promise<Food[]> {
  const { data, error } = await supabase.from('foods').select('*').eq('user_id', userId)

  if (error) throw error

  const existingFoods = data || []
  const seedKey = `foods_seeded_${userId}`
  const alreadySeeded = typeof window !== 'undefined' && localStorage.getItem(seedKey) === 'true'

  // Seed default foods once for newly confirmed or anonymous users
  if (existingFoods.length === 0 && !alreadySeeded && !seedingUsers.has(userId)) {
    seedingUsers.add(userId)
    try {
      const foodsToInsert = defaultFoods.map((food) => ({
        ...food,
        user_id: userId
      }))
      const { data: seededData, error: seedError } = await supabase
        .from('foods')
        .insert(foodsToInsert)
        .select('*')

      if (seedError) {
        console.error('Error seeding default foods:', seedError)
        return []
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem(seedKey, 'true')
      }
      return seededData || []
    } finally {
      seedingUsers.delete(userId)
    }
  }

  if (existingFoods.length > 0 && typeof window !== 'undefined') {
    localStorage.setItem(seedKey, 'true')
  }

  return existingFoods
}

export type UpdateFoodInput = Pick<
  Food,
  'name' | 'serving_size' | 'protein' | 'calories' | 'carbs'
> & { id: number }

export function useFoodData(session: Session | null) {
  const queryClient = useQueryClient()
  const userId = session?.user?.id

  const foodsQuery = useQuery({
    queryKey: queryKeys.foods(userId),
    queryFn: () => fetchUserFoods(userId!),
    enabled: Boolean(userId)
  })

  const addFoodMutation = useMutation({
    mutationFn: async (newFood: Omit<Food, 'id' | 'user_id'>) => {
      if (!userId) throw new Error('You must be logged in to add food')

      const { data, error } = await supabase
        .from('foods')
        .insert([{ ...newFood, user_id: userId }])
        .select()
        .single()

      if (error) throw error
      return data as Food
    },
    onSuccess: (createdFood) => {
      const key = queryKeys.foods(userId)
      queryClient.setQueryData<Food[]>(key, (prev = []) => [createdFood, ...prev])
      queryClient.invalidateQueries({ queryKey: key })
    }
  })

  const addDefaultFoodsMutation = useMutation({
    mutationFn: async (missingFoods: Omit<Food, 'id' | 'user_id'>[]) => {
      if (!userId) throw new Error('You must be logged in to add default foods')
      if (missingFoods.length === 0) return []

      const foodsWithUserId = missingFoods.map((food) => ({
        ...food,
        user_id: userId
      }))

      const { data, error } = await supabase.from('foods').insert(foodsWithUserId).select()

      if (error) throw error
      return (data || []) as Food[]
    },
    onSuccess: (addedFoods) => {
      const key = queryKeys.foods(userId)
      if (addedFoods.length > 0) {
        queryClient.setQueryData<Food[]>(key, (prev = []) => [...prev, ...addedFoods])
        toast.success(`Added ${addedFoods.length} missing default foods to your list`)
      }
      queryClient.invalidateQueries({ queryKey: key })
    },
    onError: (error) => {
      console.error('Error adding default foods:', error)
      toast.error('Failed to add default foods')
    }
  })

  const updateFoodMutation = useMutation({
    mutationFn: async (input: UpdateFoodInput) => {
      if (!userId) throw new Error('You must be logged in to update food')

      const { id, name, serving_size, protein, calories, carbs } = input
      const { data, error } = await supabase
        .from('foods')
        .update({ name, serving_size, protein, calories, carbs })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error
      return data as Food
    },
    onMutate: async (input) => {
      const key = queryKeys.foods(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousFoods = queryClient.getQueryData<Food[]>(key)

      queryClient.setQueryData<Food[]>(key, (prev = []) =>
        prev.map((food) =>
          food.id === input.id
            ? {
                ...food,
                name: input.name,
                serving_size: input.serving_size,
                protein: input.protein,
                calories: input.calories,
                carbs: input.carbs
              }
            : food
        )
      )

      return { previousFoods }
    },
    onError: (error, _input, context) => {
      console.error('Error updating food:', error)
      if (context?.previousFoods) {
        queryClient.setQueryData(queryKeys.foods(userId), context.previousFoods)
      }
      toast.error('Failed to update food')
    },
    onSuccess: (updatedFood) => {
      const key = queryKeys.foods(userId)
      queryClient.setQueryData<Food[]>(key, (prev = []) =>
        prev.map((food) => (food.id === updatedFood.id ? updatedFood : food))
      )
      toast.success('Food updated')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foods(userId) })
    }
  })

  const deleteFoodMutation = useMutation({
    mutationFn: async (food: Food) => {
      if (!userId || food.id === undefined) {
        throw new Error('Missing user session or food id')
      }

      const { error } = await supabase
        .from('foods')
        .delete()
        .eq('id', food.id)
        .eq('user_id', userId)

      if (error) throw error
      return food.id
    },
    onMutate: async (foodToDelete) => {
      const key = queryKeys.foods(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previousFoods = queryClient.getQueryData<Food[]>(key)

      queryClient.setQueryData<Food[]>(key, (prev = []) =>
        prev.filter((f) => f.id !== foodToDelete.id)
      )

      return { previousFoods }
    },
    onError: (error, _foodToDelete, context) => {
      console.error('Error deleting food:', error)
      if (context?.previousFoods) {
        queryClient.setQueryData(queryKeys.foods(userId), context.previousFoods)
      }
      toast.error('Failed to delete food')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foods(userId) })
    }
  })

  return {
    foodsArray: foodsQuery.data ?? [],
    isLoading: foodsQuery.isLoading,
    // mutateAsync so AddFoodModal / EditFoodForm can await & display inline form errors before closing
    addFood: addFoodMutation.mutateAsync,
    updateFood: updateFoodMutation.mutateAsync,
    // mutate for fire-and-forget actions whose errors are handled via onError toasts
    addDefaultFoods: addDefaultFoodsMutation.mutate,
    deleteFood: deleteFoodMutation.mutate,
    isAddingFood: addFoodMutation.isPending,
    isUpdatingFood: updateFoodMutation.isPending,
    isAddingDefaultFoods: addDefaultFoodsMutation.isPending,
    isDeletingFood: deleteFoodMutation.isPending
  }
}
