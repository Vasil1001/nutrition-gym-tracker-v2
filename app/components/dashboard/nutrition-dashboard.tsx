'use client'

import { useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { isSameDay } from 'date-fns'
import FoodList from '@/app/components/left-panel/food-list'
import FoodHistoryCards from '@/app/components/food-history/food-history-cards'
import GuestBanner from '@/app/components/auth/GuestBanner'
import { TargetsOnboardingBanner } from '@/app/components/dashboard/targets-onboarding-banner'
import { useFoodData } from '@/hooks/useFoodData'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useAuth } from '@/app/context/AuthContext'
import { ProteinChart } from '@/app/components/charts/protein-chart'
import { useNutritionTotals } from '@/hooks/useNutritionTotals'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { Food } from '@/lib/types'
import RightPanelSkeleton from '@/app/components/right-panel/right-panel-skeleton'
import StickyTotalsBar from '@/app/components/left-panel/sticky-totals-bar'

const RightPanel = dynamic(() => import('@/app/components/right-panel'), {
  ssr: false,
  loading: () => <RightPanelSkeleton />
})

export function NutritionDashboard() {
  const { session, user, loading: authLoading } = useAuth()

  // Client state (Zustand + persist with SSR-safe rehydration)
  const foodCounts = useFoodSelectionStore((state) => state.foodCounts)
  const addFoodToSelection = useFoodSelectionStore((state) => state.addFood)
  const removeFoodFromSelection = useFoodSelectionStore((state) => state.removeFood)
  const clearSelectedFoods = useFoodSelectionStore((state) => state.clearFoods)

  useEffect(() => {
    void useFoodSelectionStore.persist.rehydrate()
  }, [])

  // Server state (TanStack Query)
  const { foodsArray, isLoading, addFood, addDefaultFoods, deleteFood } = useFoodData(session)
  const {
    summaries,
    isLoadingSummaries,
    isSavingSummary,
    saveFoodSummary,
    deleteFoodSummary
  } = useFoodSummaries(session)
  const { hasSavedTargets, isLoading: isLoadingTargets } = useUserTargets(session)

  const handleAddFood = useCallback(
    (food: Food) => addFoodToSelection(food.name),
    [addFoodToSelection]
  )
  const handleRemoveFood = useCallback(
    (food: Food) => removeFoodFromSelection(food.name),
    [removeFoodFromSelection]
  )
  const handleSaveDay = useCallback(
    () => saveFoodSummary(foodsArray, foodCounts),
    [saveFoodSummary, foodsArray, foodCounts]
  )

  const isGuestUser = Boolean(user?.is_anonymous)
  const liveTotals = useNutritionTotals(foodsArray, foodCounts)

  // Calculate protein percentage change vs most recent previous day
  const today = new Date()
  const previousDaySummary = summaries.find((s) => !isSameDay(new Date(s.date), today))
  let proteinPercentageChange: number | undefined
  if (previousDaySummary && previousDaySummary.totalProtein > 0) {
    proteinPercentageChange =
      liveTotals.protein === 0
        ? -100
        : ((liveTotals.protein - previousDaySummary.totalProtein) /
            previousDaySummary.totalProtein) *
          100
  }

  return (
    <div className="px-4 pb-8 pt-2 sm:px-0">
      {isGuestUser && <GuestBanner userId={user?.id} />}
      <TargetsOnboardingBanner
        userId={user?.id}
        visible={!isGuestUser && !authLoading && !isLoadingTargets && !hasSavedTargets}
      />
      <StickyTotalsBar
        totals={liveTotals}
        foodCounts={foodCounts}
        onClear={clearSelectedFoods}
        onSaveDay={handleSaveDay}
        isSaving={isSavingSummary}
      />
      <div className="grid h-full gap-4 border-b pb-4 md:grid-cols-[2fr_1fr]">
        <div className="relative order-2 md:order-1">
          <FoodList
            foods={foodsArray}
            foodCounts={foodCounts}
            onAdd={handleAddFood}
            onRemove={handleRemoveFood}
            onAddFood={addFood}
            onAddDefaultFoods={addDefaultFoods}
            onDeleteFood={deleteFood}
            isLoading={authLoading || isLoading}
          />
        </div>
        <RightPanel
          selectedFoods={foodsArray}
          foodCounts={foodCounts}
          onAdd={handleAddFood}
          onRemove={handleRemoveFood}
          onSaveDay={handleSaveDay}
          isSaving={isSavingSummary}
          proteinPercentageChange={proteinPercentageChange}
        />
      </div>
      <FoodHistoryCards
        summaries={summaries}
        handleSaveDay={handleSaveDay}
        foodCounts={foodCounts}
        onDeleteSummary={deleteFoodSummary}
        isLoading={authLoading || isLoadingSummaries}
        isSaving={isSavingSummary}
      />
      <div className="rounded-xl border border-black/10 bg-[#f4f4f5]/50 dark:border-white/[0.08] dark:bg-[#19191f]/70">
        <ProteinChart data={summaries} isLoading={authLoading || isLoadingSummaries} />
      </div>
    </div>
  )
}
