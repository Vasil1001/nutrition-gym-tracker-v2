import { useState, useCallback, useRef } from 'react'
import { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabaseClient'
import { Food } from '@/lib/types'
import { defaultFoods } from '@/seed-foods'

export function useFoodData(session: Session | null) {
  const [foodsArray, setFoods] = useState<Food[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const isSeedingRef = useRef(false)

  const fetchFoods = useCallback(async () => {
    const userId = session?.user?.id
    if (!userId) {
      setFoods([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const { data, error } = await supabase.from('foods').select('*').eq('user_id', userId)

      if (error) throw error

      const existingFoods = data || []
      const seedKey = `foods_seeded_${userId}`
      const alreadySeeded = typeof window !== 'undefined' && localStorage.getItem(seedKey) === 'true'

      // Seed default foods once for newly confirmed or anonymous users
      if (existingFoods.length === 0 && !alreadySeeded && !isSeedingRef.current) {
        isSeedingRef.current = true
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
            setFoods([])
          } else {
            if (typeof window !== 'undefined') {
              localStorage.setItem(seedKey, 'true')
            }
            setFoods(seededData || [])
          }
        } finally {
          isSeedingRef.current = false
        }
        return
      }

      if (existingFoods.length > 0 && typeof window !== 'undefined') {
        localStorage.setItem(seedKey, 'true')
      }

      setFoods(existingFoods)
    } catch (error) {
      console.error('Error fetching foods:', error)
      setFoods([])
    } finally {
      setIsLoading(false)
    }
  }, [session?.user?.id])

  return { foodsArray, isLoading, fetchFoods, setFoods }
}
