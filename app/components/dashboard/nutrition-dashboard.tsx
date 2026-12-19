'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { isSameDay } from 'date-fns'
import FoodList from '@/app/components/left-panel/food-list'
import FoodHistoryCards from '@/app/components/food-history/food-history-cards'
import { TargetsOnboardingBanner } from '@/app/components/dashboard/targets-onboarding-banner'
import { DashboardMomentumStrip } from '@/app/components/dashboard/dashboard-momentum-strip'
import { SaveFlightOverlay, SaveFlightPayload } from '@/app/components/dashboard/save-flight-overlay'
import { useFoodData } from '@/hooks/useFoodData'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useAuth } from '@/app/context/AuthContext'
import { useNutritionTotals } from '@/hooks/useNutritionTotals'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { Food } from '@/lib/types'
import RightPanelSkeleton from '@/app/components/right-panel/right-panel-skeleton'
import StickyTotalsBar from '@/app/components/left-panel/sticky-totals-bar'

const RightPanel = dynamic(() => import('@/app/components/right-panel'), {
  ssr: false,
  loading: () => <RightPanelSkeleton />
})

const ProteinChart = dynamic(
  () => import('@/app/components/charts/protein-chart').then((mod) => mod.ProteinChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] animate-pulse rounded-xl bg-black/5 dark:bg-[#19191f]" />
    )
  }
)

export function NutritionDashboard() {
  const { session, user, loading: authLoading } = useAuth()

  // Client state (Zustand + persist with SSR-safe rehydration)
  const foodCounts = useFoodSelectionStore((state) => state.foodCounts)
  const addFoodToSelection = useFoodSelectionStore((state) => state.addFood)
  const removeFoodFromSelection = useFoodSelectionStore((state) => state.removeFood)
  const removeFoodEntry = useFoodSelectionStore((state) => state.removeFoodEntry)
  const clearSelectedFoods = useFoodSelectionStore((state) => state.clearFoods)

  const [flightPayload, setFlightPayload] = useState<SaveFlightPayload | null>(null)
  const [highlightLatest, setHighlightLatest] = useState(false)
  const highlightTimerRef = useRef<number | null>(null)

  useEffect(() => {
    void useFoodSelectionStore.persist.rehydrate()
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  // Server state (TanStack Query)
  const {
    foodsArray,
    isLoading,
    addFood,
    addDefaultFoods,
    isAddingDefaultFoods,
    deleteFood
  } = useFoodData(session)
  const {
    summaries,
    isLoadingSummaries,
    isSavingSummary,
    saveFoodSummary,
    deleteFoodSummary
  } = useFoodSummaries(session)
  const { targets, hasSavedTargets, isLoading: isLoadingTargets } = useUserTargets(session)

  const activeFoodCounts = useMemo(() => {
    const validNames = new Set(foodsArray.map((food) => food.name))
    const nextCounts: Record<string, number> = {}
    for (const [name, count] of Object.entries(foodCounts)) {
      if (count > 0 && validNames.has(name)) {
        nextCounts[name] = count
      }
    }
    return nextCounts
  }, [foodsArray, foodCounts])

  const handleAddFood = useCallback(
    (food: Food) => addFoodToSelection(food.name),
    [addFoodToSelection]
  )
  const handleRemoveFood = useCallback(
    (food: Food) => removeFoodFromSelection(food.name),
    [removeFoodFromSelection]
  )
  const handleDeleteFood = useCallback(
    (food: Food) => {
      deleteFood(food, {
        onSuccess: () => removeFoodEntry(food.name)
      })
    },
    [removeFoodEntry, deleteFood]
  )
  const isGuestUser = Boolean(user?.is_anonymous)
  const liveTotals = useNutritionTotals(foodsArray, activeFoodCounts)

  const handleSaveDay = useCallback(() => {
    if (Object.keys(activeFoodCounts).length > 0 && typeof document !== 'undefined') {
      const sourceEl = document.querySelector<HTMLElement>(
        '[data-save-source="selected-food-list"]'
      )
      const gridEl = document.querySelector<HTMLElement>('[data-save-target="history-grid"]')
      const targetEl = (gridEl?.firstElementChild as HTMLElement | null) ?? gridEl

      if (sourceEl && targetEl) {
        const sourceRect = sourceEl.getBoundingClientRect()
        const rawTargetRect = targetEl.getBoundingClientRect()
        const toRect =
          targetEl === gridEl
            ? {
                left: rawTargetRect.left,
                top: rawTargetRect.top,
                width: Math.min(rawTargetRect.width / 2, 180),
                height: 150
              }
            : {
                left: rawTargetRect.left,
                top: rawTargetRect.top,
                width: rawTargetRect.width,
                height: rawTargetRect.height
              }

        if (sourceRect.width > 0 && toRect.width > 0) {
          const itemCount = Object.values(activeFoodCounts).reduce((sum, count) => sum + count, 0)
          setFlightPayload({
            id: Date.now(),
            calories: liveTotals.calories,
            protein: liveTotals.protein,
            carbs: liveTotals.carbs,
            itemCount,
            fromRect: {
              left: sourceRect.left,
              top: sourceRect.top,
              width: sourceRect.width,
              height: sourceRect.height
            },
            toRect
          })
        }
      }

      setHighlightLatest(true)
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightLatest(false)
        highlightTimerRef.current = null
      }, 1200)
    }

    saveFoodSummary(foodsArray, activeFoodCounts)
  }, [saveFoodSummary, foodsArray, activeFoodCounts, liveTotals])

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
    <div className="pb-8 pt-3">
      <TargetsOnboardingBanner
        userId={user?.id}
        visible={!isGuestUser && !authLoading && !isLoadingTargets && !hasSavedTargets}
      />
      <DashboardMomentumStrip
        summaries={summaries}
        proteinTarget={targets.protein.target}
        isLoading={authLoading || isLoadingSummaries || isLoadingTargets}
      />
      <StickyTotalsBar
        totals={liveTotals}
        foodCounts={activeFoodCounts}
        onClear={clearSelectedFoods}
        onSaveDay={handleSaveDay}
        isSaving={isSavingSummary}
      />
      <div className="grid h-full gap-3 border-b pb-4 md:grid-cols-[2fr_1fr]">
        <div className="relative order-2 md:order-1">
          <FoodList
            foods={foodsArray}
            foodCounts={activeFoodCounts}
            onAdd={handleAddFood}
            onRemove={handleRemoveFood}
            onAddFood={addFood}
            onAddDefaultFoods={addDefaultFoods}
            isAddingDefaultFoods={isAddingDefaultFoods}
            onDeleteFood={handleDeleteFood}
            isLoading={authLoading || isLoading}
          />
        </div>
        <RightPanel
          selectedFoods={foodsArray}
          foodCounts={activeFoodCounts}
          onAdd={handleAddFood}
          onRemove={handleRemoveFood}
          onSaveDay={handleSaveDay}
          isSaving={isSavingSummary}
          proteinPercentageChange={proteinPercentageChange}
        />
      </div>
      <FoodHistoryCards
        summaries={summaries}
        onDeleteSummary={deleteFoodSummary}
        isLoading={authLoading || isLoadingSummaries}
        highlightLatest={highlightLatest}
      />
      <SaveFlightOverlay payload={flightPayload} onComplete={() => setFlightPayload(null)} />
      <section id="nutrition-trends" className="scroll-mt-20 border-t pt-8">
        <div className="rounded-xl bg-[#f4f4f5] p-4 shadow-sm dark:bg-[#2e3039] sm:p-5">
          <ProteinChart data={summaries} isLoading={authLoading || isLoadingSummaries} />
        </div>
      </section>
    </div>
  )
}
