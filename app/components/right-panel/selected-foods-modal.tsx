'use client'

import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { getTodayDateInputValue, resolveSummaryTargetDate } from '@/lib/food-summary-utils'
import { formatHumanPortion, formatPortionCount } from '@/lib/portion-utils'
import type { Food, FoodSummary } from '@/lib/types'
import { PixelSaveIcon } from '@/app/components/pixel-icons'
import { SaveDayDatePicker } from './save-day-date-picker'
import { SaveMealModal } from './save-meal-modal'

interface SelectedFoodsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedEntries: { food: Food; count: number }[]
  totals: {
    protein: number
    calories: number
    carbs: number
  }
  summaries?: FoodSummary[]
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onOpenFoodDetail?: (food: Food) => void
  onSaveMeal?: (name: string) => Promise<void>
  onSaveDay: () => void
  saveDate?: string
  onSaveDateChange?: (nextDateKey: string) => void
  isSaving?: boolean
}

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

export function SelectedFoodsModal({
  open,
  onOpenChange,
  selectedEntries,
  totals,
  summaries = [],
  onAdd,
  onRemove,
  onOpenFoodDetail,
  onSaveMeal,
  onSaveDay,
  saveDate,
  onSaveDateChange,
  isSaving = false
}: SelectedFoodsModalProps) {
  const effectiveSaveDate = saveDate ?? getTodayDateInputValue()
  const resolvedSaveDate = resolveSummaryTargetDate(effectiveSaveDate)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[540px] sm:rounded-2xl">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="text-lg font-bold text-foreground">
            Today&apos;s Selected Foods
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {selectedEntries.length} {selectedEntries.length === 1 ? 'item' : 'items'} selected ·
            tap a portion to adjust exact amounts
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-white p-3 text-center tabular-nums dark:bg-[#19191f]">
          <div className="space-y-0.5">
            <p className="text-base font-bold text-[#FF9800]">{Math.round(totals.calories)}</p>
            <p className="text-[11px] font-medium text-muted-foreground">Calories</p>
          </div>
          <div className="space-y-0.5 border-x border-black/5 dark:border-white/10">
            <p className="text-base font-bold text-[#2196F3]">{formatMacro(totals.protein)}g</p>
            <p className="text-[11px] font-medium text-muted-foreground">Protein</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-base font-bold text-[#4CAF50]">{formatMacro(totals.carbs)}g</p>
            <p className="text-[11px] font-medium text-muted-foreground">Carbs</p>
          </div>
        </div>

        {selectedEntries.length === 0 ? (
          <div className="rounded-xl bg-white px-4 py-8 text-center text-sm text-muted-foreground dark:bg-[#19191f]">
            No foods selected
          </div>
        ) : (
          <ul className="max-h-[52vh] divide-y divide-black/5 overflow-y-auto rounded-xl bg-white px-3.5 py-1 dark:divide-white/[0.06] dark:bg-[#19191f]">
            {selectedEntries.map(({ food, count }) => {
              const scaledCal = Math.round(Number(food.calories) * count)
              const scaledProtein = formatMacro(Number(food.protein) * count)
              const scaledCarbs = formatMacro(Number(food.carbs) * count)
              const portionLabel = formatHumanPortion(food.serving_size, count)

              return (
                <li
                  key={food.id ?? food.name}
                  className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-foreground">{food.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      {onOpenFoodDetail ? (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenChange(false)
                            onOpenFoodDetail(food)
                          }}
                          className="rounded-md bg-black/5 px-2 py-0.5 font-medium text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary dark:bg-[#2e3039]">
                          {portionLabel}
                        </button>
                      ) : (
                        <span className="rounded-md bg-black/5 px-2 py-0.5 font-medium text-muted-foreground dark:bg-[#2e3039]">
                          {portionLabel}
                        </span>
                      )}
                      <span className="whitespace-nowrap tabular-nums text-muted-foreground">
                        <span className="font-semibold text-foreground">{scaledCal} cal</span> ·{' '}
                        {scaledProtein}g protein · {scaledCarbs}g carbs
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                    <button
                      type="button"
                      aria-label={`Remove one ${food.name}`}
                      onClick={() => onRemove(food)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent bg-black/5 text-foreground transition-all duration-100 hover:border-black/15 hover:bg-black/10 hover:text-red-500 active:scale-90 dark:bg-[#2e3039] dark:hover:border-white/20 dark:hover:bg-[#383b46] dark:hover:text-red-400">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[34px] text-center text-xs font-semibold tabular-nums text-foreground">
                      x{formatPortionCount(count)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one ${food.name}`}
                      onClick={() => onAdd(food)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent bg-black/5 text-foreground transition-all duration-100 hover:border-black/15 hover:bg-black/10 hover:text-emerald-600 active:scale-90 dark:bg-[#2e3039] dark:hover:border-white/20 dark:hover:bg-[#383b46] dark:hover:text-emerald-400">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          {selectedEntries.length > 0 && (
            <div className="flex w-full items-stretch gap-1.5">
              {onSaveMeal && (
                <div className="min-w-0 flex-1">
                  <SaveMealModal
                    selectedEntries={selectedEntries}
                    totals={totals}
                    onSaveMeal={onSaveMeal}
                  />
                </div>
              )}
              <Button
                type="button"
                onClick={() => {
                  onSaveDay()
                  onOpenChange(false)
                }}
                disabled={isSaving}
                className="h-10 min-w-0 flex-1 gap-2 whitespace-nowrap rounded-lg border-0 px-3 py-0 text-[13px] font-semibold leading-none shadow-none">
                <PixelSaveIcon width={15} height={15} />
                {isSaving
                  ? 'Saving...'
                  : resolvedSaveDate.isToday
                    ? 'Save Day'
                    : `Save ${resolvedSaveDate.shortLabel}`}
              </Button>
              {onSaveDateChange && (
                <SaveDayDatePicker
                  value={effectiveSaveDate}
                  onChange={onSaveDateChange}
                  summaries={summaries}
                  disabled={isSaving}
                />
              )}
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
