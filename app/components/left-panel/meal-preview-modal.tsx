'use client'

import { Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import type { HydratedSavedMeal } from '@/lib/meal-utils'
import { formatHumanPortion } from '@/lib/portion-utils'
import type { SavedMeal } from '@/lib/types'

interface MealPreviewModalProps {
  meal: HydratedSavedMeal | null
  onClose: () => void
  onLogMeal: (meal: SavedMeal) => void
  onEditMeal: (meal: SavedMeal) => void
}

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

export function MealPreviewModal({
  meal,
  onClose,
  onLogMeal,
  onEditMeal
}: MealPreviewModalProps) {
  return (
    <Dialog open={Boolean(meal)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[460px] sm:rounded-2xl">
        {meal && (
          <>
            <DialogHeader className="pr-6 text-left">
              <DialogTitle className="break-words text-lg font-bold leading-snug text-foreground">
                {meal.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {meal.hydratedItems.length}{' '}
                {meal.hydratedItems.length === 1 ? 'ingredient' : 'ingredients'}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-white p-3 text-center tabular-nums dark:bg-[#19191f]">
              <div className="space-y-0.5">
                <p className="text-base font-bold text-[#FF9800]">
                  {Math.round(meal.totalCalories)}
                </p>
                <p className="text-[11px] font-medium text-muted-foreground">Calories</p>
              </div>
              <div className="space-y-0.5 border-x border-black/5 dark:border-white/10">
                <p className="text-base font-bold text-[#2196F3]">
                  {formatMacro(meal.totalProtein)}g
                </p>
                <p className="text-[11px] font-medium text-muted-foreground">Protein</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-base font-bold text-[#4CAF50]">
                  {formatMacro(meal.totalCarbs)}g
                </p>
                <p className="text-[11px] font-medium text-muted-foreground">Carbs</p>
              </div>
            </div>

            <ul className="max-h-[45vh] divide-y divide-black/5 overflow-y-auto rounded-xl bg-white px-3.5 py-1 dark:divide-white/[0.06] dark:bg-[#19191f]">
              {meal.hydratedItems.map((item, idx) => (
                <li key={`${item.food_id ?? item.name}-${idx}`} className="py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="break-words text-sm font-medium text-foreground">
                          {item.name}
                        </span>
                        {item.isMissing && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                            Deleted
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatHumanPortion(item.serving_size, item.count)}
                      </p>
                    </div>
                    <div className="shrink-0 whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {Math.round(item.calories)} cal
                      </span>
                      <div>
                        {formatMacro(item.protein)}g protein · {formatMacro(item.carbs)}g carbs
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onClose()
                  onEditMeal(meal)
                }}
                className="gap-1.5 rounded-lg">
                <Pencil className="h-3.5 w-3.5" />
                Edit Meal
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onLogMeal(meal)
                  onClose()
                }}
                className="gap-1.5 rounded-lg font-semibold">
                <Plus className="h-3.5 w-3.5" />
                Log Meal
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
