'use client'

import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { toast } from 'react-hot-toast'
import FoodHistoryCards from '@/app/components/food-history/food-history-cards'
import { useAuth } from '@/app/context/AuthContext'
import { useFoodData } from '@/hooks/useFoodData'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { parseSummaryDate, resolveSummaryToFoodEntries } from '@/lib/food-summary-utils'
import type { FoodSummary } from '@/lib/types'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'

export default function HistoryPage() {
  const router = useRouter()
  const { session, loading: authLoading } = useAuth()
  const { summaries, isLoadingSummaries, deleteFoodSummary } = useFoodSummaries(session)
  const { foodsArray, isLoading: isLoadingFoods } = useFoodData(session)
  const addMultipleFoods = useFoodSelectionStore((state) => state.addMultipleFoods)

  useEffect(() => {
    void useFoodSelectionStore.persist.rehydrate()
  }, [])

  const handleLogDayAgain = useCallback(
    (summary: FoodSummary) => {
      const { matched, missingNames } = resolveSummaryToFoodEntries(summary, foodsArray)
      if (matched.length === 0) {
        toast.error('None of the foods from this day are still in your list.')
        return false
      }

      addMultipleFoods(matched)
      const dateLabel = format(parseSummaryDate(summary.date), 'MMM d')
      const countLabel = `${matched.length} ${matched.length === 1 ? 'food' : 'foods'}`

      if (missingNames.length > 0) {
        toast(`Loaded ${countLabel} from ${dateLabel} (skipped deleted: ${missingNames.join(', ')})`)
      } else {
        toast.success(`Loaded ${countLabel} from ${dateLabel} into Today`)
      }

      router.push('/')
      return true
    },
    [foodsArray, addMultipleFoods, router]
  )

  return (
    <div className="pb-10 pt-0">
      <FoodHistoryCards
        summaries={summaries}
        onDeleteSummary={deleteFoodSummary}
        onLogDayAgain={handleLogDayAgain}
        isLoadingFoods={authLoading || isLoadingFoods}
        isLoading={authLoading || isLoadingSummaries}
      />
    </div>
  )
}
