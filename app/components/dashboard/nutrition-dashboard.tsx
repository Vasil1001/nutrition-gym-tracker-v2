'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { toast } from 'react-hot-toast'
import FoodList from '@/app/components/left-panel/food-list'
import { FoodDetailSheet } from '@/app/components/left-panel/food-detail-sheet'
import { SaveFlightOverlay, SaveFlightPayload } from '@/app/components/dashboard/save-flight-overlay'
import { useFoodData } from '@/hooks/useFoodData'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useMeals } from '@/hooks/useMeals'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useAuth } from '@/app/context/AuthContext'
import { useNutritionTotals } from '@/hooks/useNutritionTotals'
import { useFoodSelectionStore } from '@/store/useFoodSelectionStore'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { buildMealFromSelection, resolveMealToFoodEntries } from '@/lib/meal-utils'
import { getTodayDateInputValue } from '@/lib/food-summary-utils'
import { getFoodKey } from '@/lib/portion-utils'
import { Food, SavedMeal } from '@/lib/types'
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
  const setFoodCountInSelection = useFoodSelectionStore((state) => state.setFoodCount)
  const addMultipleFoodsToSelection = useFoodSelectionStore((state) => state.addMultipleFoods)
  const removeFoodEntry = useFoodSelectionStore((state) => state.removeFoodEntry)
  const clearSelectedFoods = useFoodSelectionStore((state) => state.clearFoods)

  const [detailFoodKey, setDetailFoodKey] = useState<string | null>(null)
  const [flightPayload, setFlightPayload] = useState<SaveFlightPayload | null>(null)
  const [saveDate, setSaveDate] = useState<string>(() => getTodayDateInputValue())

  useEffect(() => {
    void useFoodSelectionStore.persist.rehydrate()
    void useDashboardPrefsStore.persist.rehydrate()
  }, [])

  // Server state (TanStack Query)
  const {
    foodsArray,
    isLoading,
    addFood,
    updateFood,
    addDefaultFoods,
    isAddingDefaultFoods,
    deleteFood
  } = useFoodData(session)
  const { summaries, isSavingSummary, saveFoodSummary } = useFoodSummaries(session)
  const { meals, isLoadingMeals, isMealsTableMissing, createMeal, updateMeal, deleteMeal } =
    useMeals(session, foodsArray, isLoading)
  const { hasSavedTargets, isLoading: isLoadingTargets } = useUserTargets(session)

  const activeFoodCounts = useMemo(() => {
    const validKeys = new Set(foodsArray.map(getFoodKey))
    const nextCounts: Record<string, number> = {}
    for (const [key, count] of Object.entries(foodCounts)) {
      if (count > 0 && validKeys.has(key)) {
        nextCounts[key] = count
      }
    }
    return nextCounts
  }, [foodsArray, foodCounts])

  const detailFood = useMemo(
    () =>
      detailFoodKey ? (foodsArray.find((food) => getFoodKey(food) === detailFoodKey) ?? null) : null,
    [foodsArray, detailFoodKey]
  )

  const handleAddFood = useCallback(
    (food: Food) => addFoodToSelection(getFoodKey(food)),
    [addFoodToSelection]
  )
  const handleAddFoodWithCount = useCallback(
    (food: Food, count: number) => addFoodToSelection(getFoodKey(food), count),
    [addFoodToSelection]
  )
  const handleRemoveFood = useCallback(
    (food: Food) => removeFoodFromSelection(getFoodKey(food)),
    [removeFoodFromSelection]
  )
  const handleOpenFoodDetail = useCallback((food: Food) => setDetailFoodKey(getFoodKey(food)), [])
  const handleSetFoodCount = useCallback(
    (food: Food, count: number) => setFoodCountInSelection(getFoodKey(food), count),
    [setFoodCountInSelection]
  )
  const handleDeleteFood = useCallback(
    (food: Food) => {
      const key = getFoodKey(food)
      const previousCount = useFoodSelectionStore.getState().foodCounts[key] || 0
      deleteFood(food, {
        onSuccess: () => {
          removeFoodEntry(key)
          setDetailFoodKey((prev) => (prev === key ? null : prev))
        },
        onUndo: () => {
          if (previousCount > 0) {
            setFoodCountInSelection(key, previousCount)
          }
        }
      })
    },
    [removeFoodEntry, setFoodCountInSelection, deleteFood]
  )

  const handleSaveMeal = useCallback(
    async (name: string) => {
      const payload = buildMealFromSelection(name, foodsArray, activeFoodCounts)
      await createMeal(payload)
    },
    [foodsArray, activeFoodCounts, createMeal]
  )

  const handleLogMeal = useCallback(
    (meal: SavedMeal) => {
      const { matched, missingNames } = resolveMealToFoodEntries(meal, foodsArray)
      if (matched.length === 0) {
        toast.error('None of the foods in this meal are still in your list.')
        return
      }
      addMultipleFoodsToSelection(matched)
      if (missingNames.length > 0) {
        toast(`Logged "${meal.name}" (skipped deleted: ${missingNames.join(', ')})`)
      } else {
        toast.success(`Logged "${meal.name}"`)
      }
    },
    [foodsArray, addMultipleFoodsToSelection]
  )

  const isGuestUser = Boolean(user?.is_anonymous)
  const openTargetsModal = useTargetsModalStore((state) => state.openModal)
  const dismissFlight = useTargetsModalStore((state) => state.dismissFlight)
  const clearDismissFlight = useTargetsModalStore((state) => state.clearDismissFlight)
  const [targetsFlight, setTargetsFlight] = useState<SaveFlightPayload | null>(null)

  // First-ever visit: open the targets onboarding once per user.
  useEffect(() => {
    if (!user?.id || isGuestUser || authLoading || isLoadingTargets || hasSavedTargets) return
    const key = `targets_onboarding_opened_${user.id}`
    if (localStorage.getItem(key) === 'true') return
    localStorage.setItem(key, 'true')
    openTargetsModal()
  }, [user?.id, isGuestUser, authLoading, isLoadingTargets, hasSavedTargets, openTargetsModal])

  // Abandoned onboarding: fly a chip to the navbar CTA.
  useEffect(() => {
    if (!dismissFlight) return
    const targetEl = document.querySelector<HTMLElement>('[data-save-target="targets-cta"]')
    const toRect = targetEl?.getBoundingClientRect()
    if (toRect && toRect.width > 0) {
      setTargetsFlight({
        id: dismissFlight.id,
        calories: 0,
        protein: 0,
        carbs: 0,
        itemCount: 0,
        label: 'Set macro targets',
        fromRect: dismissFlight.fromRect,
        toRect: {
          left: toRect.left,
          top: toRect.top,
          width: toRect.width,
          height: toRect.height
        }
      })
    }
    clearDismissFlight()
  }, [dismissFlight, clearDismissFlight])
  const liveTotals = useNutritionTotals(foodsArray, activeFoodCounts)

  const handleSaveDay = useCallback(() => {
    if (Object.keys(activeFoodCounts).length > 0 && typeof document !== 'undefined') {
      const sourceEl = document.querySelector<HTMLElement>(
        '[data-save-source="selected-food-list"]'
      )
      const targetEl = document.querySelector<HTMLElement>(
        '[data-save-target="history-nav-link"]'
      )

      if (sourceEl && targetEl) {
        const sourceRect = sourceEl.getBoundingClientRect()
        const toRect = targetEl.getBoundingClientRect()

        if (sourceRect.width > 0 && toRect.width > 0) {
          setFlightPayload({
            id: Date.now(),
            calories: liveTotals.calories,
            protein: liveTotals.protein,
            carbs: liveTotals.carbs,
            itemCount: Object.keys(activeFoodCounts).length,
            fromRect: {
              left: sourceRect.left,
              top: sourceRect.top,
              width: sourceRect.width,
              height: sourceRect.height
            },
            toRect: {
              left: toRect.left,
              top: toRect.top,
              width: toRect.width,
              height: toRect.height
            }
          })
        }
      }
    }

    saveFoodSummary(foodsArray, activeFoodCounts, saveDate, {
      onSaved: () => setSaveDate(getTodayDateInputValue())
    })
  }, [saveFoodSummary, foodsArray, activeFoodCounts, liveTotals, saveDate])

  return (
    <div className="pb-4 pt-0">
      <StickyTotalsBar
        totals={liveTotals}
        foodCounts={activeFoodCounts}
        summaries={summaries}
        onClear={clearSelectedFoods}
        onSaveDay={handleSaveDay}
        isSaving={isSavingSummary}
      />
      <div className="grid items-stretch gap-3 md:h-[calc(100vh-10.25rem)] md:max-h-[860px] md:min-h-[520px] md:grid-cols-[minmax(0,1.35fr)_minmax(288px,1fr)] md:gap-0 lg:grid-cols-[minmax(0,1.65fr)_minmax(324px,1fr)] xl:grid-cols-[2fr_1fr]">
        <div className="relative order-2 flex min-h-0 flex-col pt-3.5 md:order-1 md:h-full md:pr-4">
          <FoodList
            foods={foodsArray}
            foodCounts={activeFoodCounts}
            onAdd={handleAddFood}
            onRemove={handleRemoveFood}
            onAddFood={addFood}
            onAddDefaultFoods={addDefaultFoods}
            isAddingDefaultFoods={isAddingDefaultFoods}
            onDeleteFood={handleDeleteFood}
            onOpenFoodDetail={handleOpenFoodDetail}
            isLoading={authLoading || isLoading}
            meals={meals}
            isLoadingMeals={authLoading || isLoadingMeals}
            isMealsTableMissing={isMealsTableMissing}
            onLogMeal={handleLogMeal}
            onCreateMeal={createMeal}
            onUpdateMeal={updateMeal}
            onDeleteMeal={deleteMeal}
          />
        </div>
        <RightPanel
          selectedFoods={foodsArray}
          foodCounts={activeFoodCounts}
          summaries={summaries}
          onAdd={handleAddFood}
          onAddSuggestion={handleAddFoodWithCount}
          onRemove={handleRemoveFood}
          onOpenFoodDetail={handleOpenFoodDetail}
          onSaveMeal={handleSaveMeal}
          onSaveDay={handleSaveDay}
          saveDate={saveDate}
          onSaveDateChange={setSaveDate}
          isSaving={isSavingSummary}
        />
      </div>
      <FoodDetailSheet
        food={detailFood}
        currentCount={detailFood ? activeFoodCounts[getFoodKey(detailFood)] || 0 : 0}
        open={Boolean(detailFood)}
        onOpenChange={(open) => {
          if (!open) setDetailFoodKey(null)
        }}
        onSetCount={handleSetFoodCount}
        onUpdateFood={updateFood}
        onDeleteFood={handleDeleteFood}
      />
      <SaveFlightOverlay payload={flightPayload} onComplete={() => setFlightPayload(null)} />
      <SaveFlightOverlay payload={targetsFlight} onComplete={() => setTargetsFlight(null)} />
    </div>
  )
}
