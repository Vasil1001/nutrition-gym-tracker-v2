'use client'

import { Food, FoodSummary } from '@/lib/types'
import SelectedFoodList from './selected-food-list'
import BMIDailyGoals from './BMIDailyGoals'
import ProgressMetricsCard from './progress-metrics-card'
import { RemainingMacroCoach } from './remaining-macro-coach'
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
  isSaving?: boolean
  proteinPercentageChange?: number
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
  isSaving = false,
  proteinPercentageChange
}: RightPanelProps) {
  const { session } = useAuth()
  const { targets, updateTargets } = useUserTargets(session)
  const totals = useNutritionTotals(selectedFoods, foodCounts)

  return (
    <div className="relative order-1 pt-3.5 md:order-2 md:border-l md:border-black/10 md:pl-4 md:dark:border-white/[0.09]">
      <div className="space-y-3.5 pb-2 scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 md:max-h-[calc(100vh-12rem)] md:overflow-y-auto">
        <BMIDailyGoals
          savedTargets={targets}
          onGoalsUpdate={updateTargets}
          totals={totals}
          foods={selectedFoods}
          onAddFood={onAdd}>
          <ProgressMetricsCard totals={totals} targets={targets} embedded />
        </BMIDailyGoals>
        <RemainingMacroCoach
          foods={selectedFoods}
          foodCounts={foodCounts}
          summaries={summaries}
          targets={{
            calories: targets.calories.target,
            protein: targets.protein.target,
            carbs: targets.carbs.target
          }}
          totals={totals}
          onAddFood={(food, count) => {
            if (onAddSuggestion) {
              onAddSuggestion(food, count)
            } else {
              onAdd(food)
            }
          }}
        />
        <SelectedFoodList
          selectedFoods={selectedFoods}
          foodCounts={foodCounts}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpenFoodDetail={onOpenFoodDetail}
          onSaveMeal={onSaveMeal}
          onSaveDay={onSaveDay}
          isSaving={isSaving}
          proteinTarget={targets.protein.target}
          totals={totals}
          proteinPercentageChange={proteinPercentageChange}
        />
      </div>
    </div>
  )
}
