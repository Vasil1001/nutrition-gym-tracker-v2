'use client'

import FoodHistoryCards from '@/app/components/food-history/food-history-cards'
import { useAuth } from '@/app/context/AuthContext'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'

export default function HistoryPage() {
  const { session, loading: authLoading } = useAuth()
  const { summaries, isLoadingSummaries, deleteFoodSummary } = useFoodSummaries(session)

  return (
    <div className="pb-10 pt-0">
      <FoodHistoryCards
        summaries={summaries}
        onDeleteSummary={deleteFoodSummary}
        isLoading={authLoading || isLoadingSummaries}
      />
    </div>
  )
}
