'use client'

import { useMemo } from 'react'
import { Food, FoodSummary } from '@/lib/types'
import { buildWeeklyCalorieBalance } from '@/lib/nutrition-analytics'
import { isSameSummaryDay } from '@/lib/food-summary-utils'
import SelectedFoodList from './selected-food-list'
import BMIDailyGoals from './BMIDailyGoals'
import { RemainingMacroCoach } from './remaining-macro-coach'
import { WeeklyPaceStrip } from './weekly-pace-strip'
import { useNutritionTotals } from '@/hooks/useNutritionTotals'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useAuth } from '@/app/context/AuthContext'

interface RightPanelProps {
  selectedFoods: Food[]
  foodCounts: { [key: string]: number }
  summaries?: FoodSummary[]
  onAdd: (food: Food) => void
  onAddSuggestion?: (food: Food, count: number) => void
  onRemove: (food: Food) => void
  onOpenFoodDetail?: (food: Food) => void
  onSaveMeal?: (name: string) => Promise<void>
  onSaveDay: () => void
  saveDate?: string
  onSaveDateChange?: (nextDateKey: string) => void
  isSaving?: boolean
}

export default function RightPanel({
  selectedFoods,
  foodCounts,
  summaries = [],
  onAdd,
  onAddSuggestion,
  onRemove,
  onOpenFoodDetail,
  onSaveMeal,
  onSaveDay,
  saveDate,
  onSaveDateChange,
  isSaving = false
}: RightPanelProps) {
  const { session } = useAuth()
  const { targets, updateTargets } = useUserTargets(session)
  const totals = useNutritionTotals(selectedFoods, foodCounts)

  const selectedCount = Object.values(foodCounts).filter((c) => c > 0).length

  const weekly = useMemo(() => {
    if (targets.calories.target <= 0) return null
    const today = new Date()
    const hasTodaySaved = summaries.some((s) => isSameSummaryDay(s.date, today))
    const merged: FoodSummary[] =
      !hasTodaySaved && totals.calories > 0
        ? [
            ...summaries,
            {
              id: 'live-today',
              date: today.toISOString(),
              user_id: '',
              totalCalories: totals.calories,
              totalProtein: totals.protein,
              totalCarbs: totals.carbs,
              foods: []
            }
          ]
        : summaries
    const res = buildWeeklyCalorieBalance(merged, targets.calories.target, today)
    return res.status === 'no_data' || res.status === 'no_target' ? null : res
  }, [summaries, targets.calories.target, totals.calories, totals.protein, totals.carbs])

  const handleCoachAdd = (food: Food, count: number) => {
    if (onAddSuggestion) {
      onAddSuggestion(food, count)
    } else {
      onAdd(food)
    }
  }

  return (
    <div className="relative order-1 flex min-h-0 flex-col pt-3.5 md:order-2 md:h-full md:border-l md:border-black/10 md:pl-4 md:dark:border-white/[0.09]">
      <div className="flex min-h-0 flex-1 flex-col">
        <SelectedFoodList
          selectedFoods={selectedFoods}
          foodCounts={foodCounts}
          summaries={summaries}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpenFoodDetail={onOpenFoodDetail}
          onSaveMeal={onSaveMeal}
          onSaveDay={onSaveDay}
          saveDate={saveDate}
          onSaveDateChange={onSaveDateChange}
          isSaving={isSaving}
          totals={totals}
          renderTopSlot={(openExpandModal) => (
            <BMIDailyGoals
              savedTargets={targets}
              onGoalsUpdate={updateTargets}
              totals={totals}
              foods={selectedFoods}
              onAddFood={onAdd}
              selectedCount={selectedCount}
              onExpandSelected={openExpandModal}
            />
          )}
          subHeaderSlot={weekly ? <WeeklyPaceStrip weekly={weekly} /> : undefined}
          bottomSlot={
            <RemainingMacroCoach
              foods={selectedFoods}
              foodCounts={foodCounts}
              targets={{
                calories: targets.calories.target,
                protein: targets.protein.target,
                carbs: targets.carbs.target
              }}
              totals={totals}
              onAddFood={handleCoachAdd}
            />
          }
        />
      </div>
    </div>
  )
}
